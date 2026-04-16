import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return ctx.db.query("leads").order("desc").take(200);
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    address: v.string(),
    phone: v.string(),
    website: v.string(),
    email: v.string(),
    icpFitNotes: v.string(),
    scrapedAt: v.string(),
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("leads", { ...args, status: "new" });
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("leads"),
    status: v.union(
      v.literal("new"),
      v.literal("contacted"),
      v.literal("deal")
    ),
  },
  handler: async (ctx, { id, status }) => {
    await ctx.db.patch(id, { status });
  },
});
