import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  threads: defineTable({
    resourceId: v.string(),
    title: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_resource", ["resourceId"]),

  leads: defineTable({
    name: v.string(),
    address: v.string(),
    phone: v.string(),
    website: v.string(),
    email: v.string(),
    icpFitNotes: v.string(),
    scrapedAt: v.string(),
    status: v.union(
      v.literal("new"),
      v.literal("contacted"),
      v.literal("deal")
    ),
  }).index("by_status", ["status"]),
});
