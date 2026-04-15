import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const list = query({
  args: { resourceId: v.string() },
  handler: async (ctx, { resourceId }) => {
    return ctx.db
      .query("threads")
      .withIndex("by_resource", (q) => q.eq("resourceId", resourceId))
      .collect();
  },
});

export const create = mutation({
  args: {
    resourceId: v.string(),
    title: v.optional(v.string()),
  },
  handler: async (ctx, { resourceId, title }) => {
    return ctx.db.insert("threads", {
      resourceId,
      title,
      createdAt: Date.now(),
    });
  },
});
