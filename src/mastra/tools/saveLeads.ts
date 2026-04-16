import { createTool } from "@mastra/core/tools";
import { ConvexHttpClient } from "convex/browser";
import { z } from "zod";
import { api } from "../../../convex/_generated/api";

const LeadSchema = z.object({
  name: z.string(),
  address: z.string(),
  phone: z.string(),
  website: z.string(),
  email: z.string(),
  icpFitNotes: z.string(),
  scrapedAt: z.string(),
});

export const saveLeads = createTool({
  id: "save-leads",
  description:
    "Zapisuje ustrukturyzowane leady do bazy Convex. Każdy lead pojawia się natychmiast w kolumnie 'Nowe lidy' na Kanbanie.",
  inputSchema: z.object({
    leads: z.array(LeadSchema).describe("Tablica leadów do zapisania"),
  }),
  outputSchema: z.object({
    savedCount: z.number(),
    filePath: z.string(),
  }),
  execute: async ({ leads }) => {
    const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
    if (!convexUrl) throw new Error("NEXT_PUBLIC_CONVEX_URL nie jest ustawiony");

    const client = new ConvexHttpClient(convexUrl);

    await Promise.all(
      leads.map((lead) => client.mutation(api.leads.create, lead))
    );

    return { savedCount: leads.length, filePath: "convex" };
  },
});
