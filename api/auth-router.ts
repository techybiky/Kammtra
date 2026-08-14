import * as cookie from "cookie";
import { z } from "zod";
import { eq } from "drizzle-orm";
import { Session } from "@contracts/constants";
import { getSessionCookieOptions } from "./lib/cookies";
import { createRouter, publicQuery } from "./middleware";
import { signSessionToken } from "./kimi/session";
import { getDb } from "./queries/connection";
import { users } from "@db/schema";
import { env } from "./lib/env";

/* --------------------------- mobile OTP sign-in --------------------------- */

type OtpEntry = { code: string; expiresAt: number; attempts: number };

/**
 * In-memory OTP store — fine for a single-node deployment and local dev.
 * Swap for Redis (or the DB) if you ever run multiple instances.
 */
const otpStore = new Map<string, OtpEntry>();
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;

/** Strip everything but digits and normalize to a 10-digit Indian mobile. */
function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits;
}

const phoneSchema = z
  .string()
  .transform(normalizePhone)
  .refine((p) => /^[6-9]\d{9}$/.test(p), {
    message: "Enter a valid 10-digit Indian mobile number",
  });

function generateCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function setSessionCookie(ctx: { req: Request; resHeaders: Headers }, token: string) {
  const opts = getSessionCookieOptions(ctx.req.headers);
  ctx.resHeaders.append(
    "set-cookie",
    cookie.serialize(Session.cookieName, token, {
      httpOnly: opts.httpOnly,
      path: opts.path,
      sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
      secure: opts.secure,
      maxAge: Session.maxAgeMs / 1000,
    }),
  );
}

/**
 * Shared account upsert: find the user by phone-derived unionId, create it on
 * first sign-in (name required), bump lastSignInAt, and start a session.
 */
async function signInWithPhone(
  ctx: { req: Request; resHeaders: Headers },
  input: { phone: string; name?: string },
) {
  const db = getDb();
  const e164 = `+91${input.phone}`;
  const unionId = `phone:${e164}`;

  let user = await db.query.users.findFirst({ where: eq(users.unionId, unionId) });
  let created = false;
  if (!user) {
    if (!input.name) {
      throw new Error("NAME_REQUIRED");
    }
    await db
      .insert(users)
      .values({ unionId, name: input.name, phone: e164, lastSignInAt: new Date() });
    user = await db.query.users.findFirst({ where: eq(users.unionId, unionId) });
    created = true;
  } else {
    await db
      .update(users)
      .set({ lastSignInAt: new Date(), ...(input.name ? { name: input.name } : {}) })
      .where(eq(users.id, user.id));
  }
  if (!user) throw new Error("Registration failed — please try again.");

  const token = await signSessionToken({ unionId, clientId: env.appId });
  setSessionCookie(ctx, token);

  return { id: user.id, name: user.name, phone: e164, isNewUser: created };
}

export const authRouter = createRouter({
  me: publicQuery.query((opts) => opts.ctx.user ?? null),

  logout: publicQuery.mutation(async ({ ctx }) => {
    const opts = getSessionCookieOptions(ctx.req.headers);
    ctx.resHeaders.append(
      "set-cookie",
      cookie.serialize(Session.cookieName, "", {
        httpOnly: opts.httpOnly,
        path: opts.path,
        sameSite: opts.sameSite?.toLowerCase() as "lax" | "none",
        secure: opts.secure,
        maxAge: 0,
      }),
    );
    return { success: true };
  }),

  /**
   * Step 1 of mobile onboarding: request an OTP for a phone number.
   * In production this is where an SMS provider (MSG91, Twilio, …) is called.
   * Outside production the code is returned as `devCode` so the flow stays
   * testable end-to-end without an SMS gateway.
   */
  requestOtp: publicQuery
    .input(z.object({ phone: phoneSchema }))
    .mutation(async ({ input }) => {
      const code = generateCode();
      otpStore.set(input.phone, { code, expiresAt: Date.now() + OTP_TTL_MS, attempts: 0 });

      const db = getDb();
      const existing = await db.query.users.findFirst({ where: eq(users.phone, `+91${input.phone}`) });

      // TODO(production): send `code` via SMS provider instead of logging.
      console.log(`[auth] OTP for +91 ${input.phone}: ${code}`);

      return {
        sent: true,
        isNewUser: !existing,
        devCode: env.isProduction ? undefined : code,
      };
    }),

  /**
   * Step 2 of mobile onboarding: verify the OTP. Creates the account on first
   * sign-in (name required) and starts a session via the shared cookie.
   */
  verifyOtp: publicQuery
    .input(
      z.object({
        phone: phoneSchema,
        code: z.string().regex(/^\d{6}$/, "Enter the 6-digit code"),
        name: z.string().trim().min(2, "Tell us your name").max(60).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const entry = otpStore.get(input.phone);
      if (!entry || entry.expiresAt < Date.now()) {
        throw new Error("Code expired — request a new one.");
      }
      entry.attempts += 1;
      if (entry.attempts > OTP_MAX_ATTEMPTS) {
        otpStore.delete(input.phone);
        throw new Error("Too many wrong attempts — request a new code.");
      }
      if (entry.code !== input.code) {
        throw new Error("Incorrect code. Please try again.");
      }
      otpStore.delete(input.phone);

      return signInWithPhone(ctx, input);
    }),

  /**
   * OTP-free mobile sign-in / registration.
   * Temporary: OTP verification is skipped until an SMS provider is wired in.
   * When that lands, the client goes back to requestOtp → verifyOtp.
   */
  mobileSignIn: publicQuery
    .input(
      z.object({
        phone: phoneSchema,
        name: z.string().trim().min(2, "Tell us your name").max(60).optional(),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      // TODO(otp): require a verified OTP once SMS integration is ready.
      return signInWithPhone(ctx, input);
    }),
});
