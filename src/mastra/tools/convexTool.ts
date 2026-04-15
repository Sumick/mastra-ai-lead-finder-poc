import { createTool } from "@mastra/core/tools";
import { z } from "zod";

/**
 * Placeholder Convex tool — replace with real fetchQuery/fetchMutation calls.
 *
 * Example pattern for calling Convex server-side from a Mastra tool:
 *
 *   import { fetchQuery, fetchMutation } from "convex/nextjs";
 *   import { api } from "@/convex/_generated/api";
 *
 *   const data = await fetchQuery(api.threads.list, { resourceId });
 */
export const listThreadsTool = createTool({
  id: "list-threads",
  description: "List conversation threads for a given resource (user/entity).",
  inputSchema: z.object({
    resourceId: z.string().describe("The resource ID to list threads for"),
  }),
  outputSchema: z.object({
    threads: z.array(
      z.object({
        _id: z.string(),
        resourceId: z.string(),
        title: z.string().optional(),
        createdAt: z.number(),
      })
    ),
  }),
  execute: async (inputData) => {
    // TODO: replace with real Convex query once _generated types exist
    // const threads = await fetchQuery(api.threads.list, { resourceId: inputData.resourceId });
    return {
      threads: [
        {
          _id: "placeholder",
          resourceId: inputData.resourceId,
          title: "Placeholder thread",
          createdAt: Date.now(),
        },
      ],
    };
  },
});
