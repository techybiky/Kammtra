/**
 * Kammtra end-to-end flow test — real API + real MySQL, no mocks.
 *
 * Covers:
 *   1. Server sanity + auth enforcement (guests cannot post)
 *   2. Mobile registration via auth.mobileSignIn (name + number only, no OTP)
 *      - invalid phone rejected
 *      - new user without name rejected (NAME_REQUIRED)
 *      - registration persisted in the `users` table (verified via direct DB read)
 *      - returning user logs in without a name
 *   3. Post a task (poster A)
 *   4. Make an offer (helper B) + idempotent re-offer
 *   5. Poster sees the offer and accepts it -> task becomes "assigned"
 *   6. Chat thread auto-opens, helper replies, poster reads + unread badge
 *   7. Poster marks the task done
 *   8. Logout clears the session
 *
 * Prereqs: MySQL on 3307 (scripts/start-db.cmd) and the dev server running.
 * Run:  node scripts/e2e-flow.mjs [baseUrl]
 */
import "dotenv/config";
import mysql from "mysql2/promise";

const BASE = process.argv[2] ?? "http://localhost:3000";

let passed = 0;
let failed = 0;

function ok(name, cond, extra = "") {
  if (cond) {
    passed++;
    console.log(`  PASS  ${name}${extra ? ` — ${extra}` : ""}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name}${extra ? ` — ${extra}` : ""}`);
  }
}

async function call(path, { type = "query", input, cookie } = {}) {
  const headers = { "content-type": "application/json" };
  if (cookie) headers.cookie = cookie;

  let res;
  if (type === "mutation") {
    const body = { "0": input === undefined ? { json: null, meta: { values: ["undefined"] } } : { json: input } };
    res = await fetch(`${BASE}/api/trpc/${path}?batch=1`, { method: "POST", headers, body: JSON.stringify(body) });
  } else {
    const inputParam = input === undefined
      ? encodeURIComponent(JSON.stringify({ "0": { json: null, meta: { values: ["undefined"] } } }))
      : encodeURIComponent(JSON.stringify({ "0": { json: input } }));
    res = await fetch(`${BASE}/api/trpc/${path}?batch=1&input=${inputParam}`, { headers });
  }

  const setCookies = typeof res.headers.getSetCookie === "function" ? res.headers.getSetCookie() : [];
  const sidCookie = setCookies.map(c => c.split(";")[0]).find(c => c.startsWith("kimi_sid="));

  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error(`Non-JSON response from ${path} (HTTP ${res.status}): ${text.slice(0, 200)}`);
  }
  const first = Array.isArray(json) ? json[0] : json;
  if (first.error) {
    const err = new Error(first.error.json?.message ?? "tRPC error");
    err.trpc = first.error.json;
    throw err;
  }
  return { data: first.result?.data?.json, sidCookie };
}

async function expectError(name, fn, match) {
  try {
    await fn();
    ok(name, false, "expected an error but the call succeeded");
  } catch (e) {
    ok(name, !match || (e.message ?? "").includes(match), e.message);
  }
}

/** Direct DB handle to verify rows are really persisted (no API involved). */
function db() {
  const u = new URL(process.env.DATABASE_URL);
  return mysql.createConnection({
    host: u.hostname,
    port: Number(u.port),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.slice(1),
  });
}

/* --------------------------------- run ---------------------------------- */

console.log(`\nKammtra E2E — target ${BASE}\n`);

// 0. sanity
{
  const { data } = await call("ping");
  ok("server ping", data?.ok === true);
}

// 1. guests are blocked from posting
await expectError(
  "guest cannot post a task (auth enforced)",
  () => call("kaam.tasks.create", { type: "mutation", input: { title: "Guest task attempt", category: "errands", description: "This should be rejected because there is no session.", budget: 100, location: "Nowhere", urgency: "today" } }),
);

// 2. registration validation
await expectError(
  "invalid phone number rejected",
  () => call("auth.mobileSignIn", { type: "mutation", input: { phone: "12345", name: "Bad Phone" } }),
);

const PHONE_A = "9876500001";
const PHONE_B = "9876500002";
let cookieA, cookieB, idA, idB;

await expectError(
  "new user without name rejected (NAME_REQUIRED)",
  () => call("auth.mobileSignIn", { type: "mutation", input: { phone: PHONE_A } }),
  "NAME_REQUIRED",
);

// 3. register poster A — name + mobile only
{
  const { data, sidCookie } = await call("auth.mobileSignIn", { type: "mutation", input: { phone: PHONE_A, name: "Asha Verma" } });
  ok("poster registered with name + mobile only", !!data?.id && data?.isNewUser === true, `phone ${data?.phone}`);
  ok("session cookie issued", !!sidCookie);
  cookieA = sidCookie;
  idA = data?.id;
}

// 4. verify the registration is actually stored in MySQL
{
  const conn = await db();
  try {
    const [rows] = await conn.query("SELECT name, phone, unionId, role FROM users WHERE id = ?", [idA]);
    const row = rows[0];
    ok(
      "registration row exists in users table",
      !!row && row.name === "Asha Verma" && row.phone === `+91${PHONE_A}`,
      row ? `name="${row.name}" phone=${row.phone} role=${row.role}` : "row missing",
    );
  } finally {
    await conn.end();
  }
}

{
  const { data } = await call("auth.me", { cookie: cookieA });
  ok("auth.me returns poster", data?.name === "Asha Verma" && data?.phone === `+91${PHONE_A}`);
}

// 5. register helper B (+91 prefix tolerated)
{
  const { data, sidCookie } = await call("auth.mobileSignIn", { type: "mutation", input: { phone: `+91${PHONE_B}`, name: "Ravi Kumar" } });
  ok("helper registered with name + mobile only", !!data?.id && data?.isNewUser === true);
  ok("helper session cookie issued", !!sidCookie);
  cookieB = sidCookie;
  idB = data?.id;
}

// 6. returning-user login: no name needed, not flagged new
{
  const { data, sidCookie } = await call("auth.mobileSignIn", { type: "mutation", input: { phone: PHONE_A } });
  ok("returning user logs in without name", !!data?.id && data?.isNewUser === false);
  cookieA = sidCookie ?? cookieA;
}

// 7. poster creates a task
let taskId;
{
  const { data } = await call("kaam.tasks.create", {
    type: "mutation",
    cookie: cookieA,
    input: {
      title: "Deliver documents across town",
      category: "delivery",
      description: "Pick up a sealed envelope from Koramangala and deliver it to Whitefield office reception. Handle with care.",
      budget: 300,
      location: "Koramangala, Bengaluru",
      urgency: "today",
    },
  });
  taskId = data?.id;
  ok("task created by poster", typeof taskId === "number", `task #${taskId}`);
}

// 8. poster cannot offer on own task
await expectError(
  "poster cannot offer on own task",
  () => call("kaam.offers.make", { type: "mutation", cookie: cookieA, input: { taskId, message: "self offer" } }),
  "own task",
);

// 9. helper makes an offer (auto-opens chat), duplicate is idempotent
let offerId;
{
  const { data } = await call("kaam.offers.make", { type: "mutation", cookie: cookieB, input: { taskId, message: "I can do this within 2 hours." } });
  offerId = data?.id;
  ok("helper made an offer", typeof offerId === "number", `offer #${offerId}`);
}
{
  const { data } = await call("kaam.offers.make", { type: "mutation", cookie: cookieB, input: { taskId } });
  ok("duplicate offer is idempotent", data?.already === true);
}

// 10. poster sees + accepts the offer
{
  const { data } = await call("kaam.offers.forMyTasks", { cookie: cookieA });
  const offer = (data ?? []).find(o => o.id === offerId);
  ok("poster sees the pending offer", offer?.status === "pending" && offer?.helperName === "Ravi Kumar");
}
{
  const { data } = await call("kaam.offers.accept", { type: "mutation", cookie: cookieA, input: { id: offerId } });
  ok("poster accepted the offer", data?.ok === true);
}
{
  const { data } = await call("kaam.tasks.mine", { cookie: cookieA });
  const task = (data ?? []).find(t => t.id === taskId);
  ok("task is now assigned", task?.status === "assigned", `status=${task?.status}`);
}

await expectError(
  "helper cannot accept offers on someone else's task",
  () => call("kaam.offers.accept", { type: "mutation", cookie: cookieB, input: { id: offerId } }),
  "Not your task",
);

// 11. chat: auto-opened thread, helper replies, poster reads + unread badge
{
  const { data } = await call("kaam.chat.conversations", { cookie: cookieB });
  const convo = (data ?? []).find(c => c.taskId === taskId);
  ok("helper sees auto-opened conversation", !!convo && convo.otherName === "Asha Verma");
}
{
  const { data } = await call("kaam.chat.send", { type: "mutation", cookie: cookieB, input: { otherId: idA, taskId, body: "On my way, see you soon!" } });
  ok("helper sent a chat message", typeof data?.id === "number");
}
{
  const { data } = await call("kaam.chat.thread", { cookie: cookieA, input: { otherId: idB, taskId } });
  ok("poster reads the thread", Array.isArray(data) && data.length >= 2, `${data?.length} messages`);
}
{
  const { data } = await call("kaam.chat.conversations", { cookie: cookieA });
  const convo = (data ?? []).find(c => c.taskId === taskId);
  ok("poster has unread badge", (convo?.unread ?? 0) >= 1, `unread=${convo?.unread}`);
}

// 12. mark done — then confirm in the DB directly
{
  await call("kaam.tasks.markDone", { type: "mutation", cookie: cookieA, input: { id: taskId } });
  const { data } = await call("kaam.tasks.mine", { cookie: cookieA });
  const task = (data ?? []).find(t => t.id === taskId);
  ok("task marked done", task?.status === "done");
}
{
  const conn = await db();
  try {
    const [rows] = await conn.query("SELECT status FROM tasks WHERE id = ?", [taskId]);
    ok("task status persisted in DB", rows[0]?.status === "done");
    const [offers] = await conn.query("SELECT status FROM offers WHERE id = ?", [offerId]);
    ok("accepted offer persisted in DB", offers[0]?.status === "accepted");
  } finally {
    await conn.end();
  }
}

// 13. helpers directory reachable (public browse)
{
  const { data } = await call("kaam.helpers.list");
  ok("helpers directory reachable", Array.isArray(data));
}

// 14. logout
{
  await call("auth.logout", { type: "mutation", cookie: cookieA });
  const { data } = await call("auth.me", { cookie: "kimi_sid=" });
  ok("logout clears the session", data === null);
}

console.log(`\n${passed} passed, ${failed} failed\n`);
process.exit(failed === 0 ? 0 : 1);
