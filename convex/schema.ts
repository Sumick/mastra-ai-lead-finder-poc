import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Placeholder table — replace with your CRM domain entities later
  threads: defineTable({
    resourceId: v.string(),
    title: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_resource", ["resourceId"]),
});
