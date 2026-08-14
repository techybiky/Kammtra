import { z } from "zod";
import { and, desc, eq, or, sql } from "drizzle-orm";
import { createRouter, publicQuery, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { helperProfiles, messages, offers, tasks, users } from "@db/schema";

const taskCardSelect = {
  id: tasks.id,
  userId: tasks.userId,
  title: tasks.title,
  category: tasks.category,
  description: tasks.description,
  budget: tasks.budget,
  location: tasks.location,
  urgency: tasks.urgency,
  status: tasks.status,
  createdAt: tasks.createdAt,
  posterName: users.name,
  posterAvatar: users.avatar,
  offersCount: sql<number>`(select count(*) from ${offers} where ${offers.taskId} = ${tasks.id})`.mapWith(Number),
};

export const kaamRouter = createRouter({
  tasks: createRouter({
    list: publicQuery
      .input(
        z.object({
          category: z.string().optional(),
          query: z.string().optional(),
          sort: z.enum(["new", "pay"]).default("new"),
        }),
      )
      .query(async ({ input }) => {
        const db = getDb();
        const conds = [];
        if (input.category && input.category !== "all") conds.push(eq(tasks.category, input.category));
        if (input.query?.trim()) {
          const q = `%${input.query.trim()}%`;
          conds.push(or(sql`${tasks.title} like ${q}`, sql`${tasks.location} like ${q}`, sql`${tasks.description} like ${q}`));
        }
        const rows = await db
          .select(taskCardSelect)
          .from(tasks)
          .innerJoin(users, eq(tasks.userId, users.id))
          .where(conds.length ? and(...conds) : undefined)
          .orderBy(input.sort === "pay" ? desc(tasks.budget) : desc(tasks.createdAt))
          .limit(100);
        return rows;
      }),

    mine: authedQuery.query(({ ctx }) =>
      getDb()
        .select(taskCardSelect)
        .from(tasks)
        .innerJoin(users, eq(tasks.userId, users.id))
        .where(eq(tasks.userId, ctx.user!.id))
        .orderBy(desc(tasks.createdAt)),
    ),

    create: authedQuery
      .input(
        z.object({
          title: z.string().min(8).max(255),
          category: z.string().min(1),
          description: z.string().min(20),
          budget: z.number().int().min(50).max(100000),
          location: z.string().min(3).max(255),
          urgency: z.enum(["now", "today", "flexible"]),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        const [{ id }] = await db.insert(tasks).values({ ...input, userId: ctx.user!.id }).$returningId();
        return { id };
      }),

    update: authedQuery
      .input(
        z.object({
          id: z.number(),
          title: z.string().min(8).max(255).optional(),
          description: z.string().min(20).optional(),
          budget: z.number().int().min(50).max(100000).optional(),
          location: z.string().min(3).max(255).optional(),
          urgency: z.enum(["now", "today", "flexible"]).optional(),
          status: z.enum(["open", "assigned", "done"]).optional(),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...patch } = input;
        await getDb()
          .update(tasks)
          .set(patch)
          .where(and(eq(tasks.id, id), eq(tasks.userId, ctx.user!.id)));
        return { ok: true };
      }),

    markDone: authedQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await getDb()
          .update(tasks)
          .set({ status: "done" })
          .where(and(eq(tasks.id, input.id), eq(tasks.userId, ctx.user!.id)));
        return { ok: true };
      }),
  }),

  offers: createRouter({
    make: authedQuery
      .input(z.object({ taskId: z.number(), message: z.string().max(500).optional() }))
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        const task = await db.query.tasks.findFirst({ where: eq(tasks.id, input.taskId) });
        if (!task) throw new Error("Task not found");
        if (task.userId === ctx.user!.id) throw new Error("You cannot offer on your own task");
        const existing = await db.query.offers.findFirst({
          where: and(eq(offers.taskId, input.taskId), eq(offers.helperId, ctx.user!.id)),
        });
        if (existing) return { id: existing.id, already: true };
        const [{ id }] = await db
          .insert(offers)
          .values({ taskId: input.taskId, helperId: ctx.user!.id, message: input.message })
          .$returningId();
        // Auto-open a chat thread with the task owner
        await db.insert(messages).values({
          taskId: input.taskId,
          senderId: ctx.user!.id,
          receiverId: task.userId,
          body: input.message?.trim() || "Hi! I can help with this task. When should I start?",
        });
        return { id, already: false };
      }),

    myOfferForTask: authedQuery
      .input(z.object({ taskId: z.number() }))
      .query(({ ctx, input }) =>
        getDb().query.offers.findFirst({
          where: and(eq(offers.taskId, input.taskId), eq(offers.helperId, ctx.user!.id)),
        }),
      ),

    forMyTasks: authedQuery.query(({ ctx }) =>
      getDb()
        .select({
          id: offers.id,
          taskId: offers.taskId,
          message: offers.message,
          status: offers.status,
          createdAt: offers.createdAt,
          helperName: users.name,
          taskTitle: tasks.title,
        })
        .from(offers)
        .innerJoin(tasks, eq(offers.taskId, tasks.id))
        .innerJoin(users, eq(offers.helperId, users.id))
        .where(eq(tasks.userId, ctx.user!.id))
        .orderBy(desc(offers.createdAt)),
    ),

    accept: authedQuery
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const db = getDb();
        const offer = await db.query.offers.findFirst({ where: eq(offers.id, input.id) });
        if (!offer) throw new Error("Offer not found");
        const task = await db.query.tasks.findFirst({ where: eq(tasks.id, offer.taskId) });
        if (!task || task.userId !== ctx.user!.id) throw new Error("Not your task");
        await db.update(offers).set({ status: "accepted" }).where(eq(offers.id, input.id));
        await db.update(tasks).set({ status: "assigned" }).where(eq(tasks.id, offer.taskId));
        return { ok: true };
      }),
  }),

  helpers: createRouter({
    list: publicQuery.query(() =>
      getDb()
        .select({
          id: helperProfiles.id,
          userId: helperProfiles.userId,
          skills: helperProfiles.skills,
          ratePerHour: helperProfiles.ratePerHour,
          about: helperProfiles.about,
          city: helperProfiles.city,
          available: helperProfiles.available,
          name: users.name,
          avatar: users.avatar,
          jobsDone: sql<number>`(select count(*) from ${offers} where ${offers.helperId} = ${helperProfiles.userId} and ${offers.status} = 'accepted')`.mapWith(Number),
        })
        .from(helperProfiles)
        .innerJoin(users, eq(helperProfiles.userId, users.id))
        .orderBy(desc(helperProfiles.createdAt))
        .limit(100),
    ),

    myProfile: authedQuery.query(({ ctx }) =>
      getDb().query.helperProfiles.findFirst({ where: eq(helperProfiles.userId, ctx.user!.id) }),
    ),

    upsert: authedQuery
      .input(
        z.object({
          skills: z.string().min(2).max(500),
          ratePerHour: z.number().int().min(50).max(10000),
          about: z.string().min(20),
          city: z.string().min(2).max(100),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        await getDb()
          .insert(helperProfiles)
          .values({ ...input, userId: ctx.user!.id })
          .onDuplicateKeyUpdate({ set: { ...input } });
        return { ok: true };
      }),
  }),

  chat: createRouter({
    conversations: authedQuery.query(async ({ ctx }) => {
      const db = getDb();
      const me = ctx.user!.id;
      const rows = await db
        .select({
          id: messages.id,
          taskId: messages.taskId,
          senderId: messages.senderId,
          receiverId: messages.receiverId,
          body: messages.body,
          createdAt: messages.createdAt,
          taskTitle: tasks.title,
        })
        .from(messages)
        .leftJoin(tasks, eq(messages.taskId, tasks.id))
        .where(or(eq(messages.senderId, me), eq(messages.receiverId, me)))
        .orderBy(desc(messages.createdAt))
        .limit(500);

      // Group by (taskId, otherUserId) and count unread messages
      const seen = new Map<string, { otherId: number; taskId: number | null; taskTitle: string | null; lastMessage: string; lastAt: Date; unread: number; seenMyMessage: boolean }>();
      for (const m of rows) {
        const otherId = m.senderId === me ? m.receiverId : m.senderId;
        const key = `${m.taskId ?? "x"}-${otherId}`;
        if (!seen.has(key)) {
          seen.set(key, {
            otherId,
            taskId: m.taskId,
            taskTitle: m.taskTitle,
            lastMessage: m.body,
            lastAt: m.createdAt,
            unread: 0,
            seenMyMessage: false,
          });
        }
        const entry = seen.get(key)!;
        if (entry.seenMyMessage) continue;
        if (m.senderId === me) {
          entry.seenMyMessage = true;
          entry.unread = 0;
        } else if (m.receiverId === me) {
          entry.unread += 1;
        }
      }
      const otherIds = [...new Set([...seen.values()].map((v) => v.otherId))];
      const names = new Map<number, string>();
      for (const oid of otherIds) {
        const u = await db.query.users.findFirst({ where: eq(users.id, oid) });
        names.set(oid, u?.name ?? "User");
      }
      return [...seen.entries()].map(([key, v]) => ({
        key,
        otherId: v.otherId,
        otherName: names.get(v.otherId) ?? "User",
        taskId: v.taskId,
        taskTitle: v.taskTitle,
        lastMessage: v.lastMessage,
        lastAt: v.lastAt,
        unread: v.unread,
      }));
    }),

    thread: authedQuery
      .input(z.object({ otherId: z.number(), taskId: z.number().nullable() }))
      .query(async ({ ctx, input }) => {
        const me = ctx.user!.id;
        const conds = [
          or(
            and(eq(messages.senderId, me), eq(messages.receiverId, input.otherId)),
            and(eq(messages.senderId, input.otherId), eq(messages.receiverId, me)),
          ),
        ];
        if (input.taskId == null) conds.push(sql`${messages.taskId} is null`);
        else conds.push(eq(messages.taskId, input.taskId));
        return getDb()
          .select()
          .from(messages)
          .where(and(...conds))
          .orderBy(messages.createdAt)
          .limit(200);
      }),

    send: authedQuery
      .input(
        z.object({
          otherId: z.number(),
          taskId: z.number().nullable(),
          body: z.string().min(1).max(1000),
        }),
      )
      .mutation(async ({ ctx, input }) => {
        const [{ id }] = await getDb()
          .insert(messages)
          .values({ taskId: input.taskId, senderId: ctx.user!.id, receiverId: input.otherId, body: input.body })
          .$returningId();
        return { id };
      }),
  }),
});
