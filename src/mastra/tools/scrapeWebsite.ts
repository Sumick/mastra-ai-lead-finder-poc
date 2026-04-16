import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const EMAIL_REGEX = /[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}/g;

export const scrapeWebsite = createTool({
  id: "scrape-website",
  description:
    "Scrapuje stronę www firmy przez Firecrawl i wyciąga email kontaktowy oraz opcjonalnie imię kontaktu.",
  inputSchema: z.object({
    websiteUrl: z.string().url().describe("URL strony do zescrapowania"),
  }),
  outputSchema: z.object({
    email: z.string().nullable(),
    contactName: z.string().nullable(),
    error: z.string().nullable(),
  }),
  execute: async ({ websiteUrl }) => {
    const apiKey = process.env.FIRECRAWL_API_KEY;
    if (!apiKey) throw new Error("FIRECRAWL_API_KEY nie jest ustawiony");

    let response: Response;
    try {
      response = await fetch("https://api.firecrawl.dev/v1/scrape", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          url: websiteUrl,
          formats: ["markdown"],
          onlyMainContent: true,
        }),
      });
    } catch {
      return { email: null, contactName: null, error: "Strona niedostępna, pomijam." };
    }

    if (!response.ok) {
      return { email: null, contactName: null, error: "Strona niedostępna, pomijam." };
    }

    const data = (await response.json()) as {
      success?: boolean;
      data?: { markdown?: string };
    };

    if (!data.success || !data.data?.markdown) {
      return { email: null, contactName: null, error: "Brak treści strony, pomijam." };
    }

    const markdown = data.data.markdown;
    const emails = markdown.match(EMAIL_REGEX) ?? [];

    const filtered = emails.filter(
      (e) =>
        !e.includes("sentry") &&
        !e.includes("example") &&
        !e.includes("noreply") &&
        !e.includes("@2x") &&
        !e.endsWith(".png") &&
        !e.endsWith(".jpg")
    );

    const email = filtered[0] ?? null;

    const nameMatch = markdown.match(
      /(?:kontakt|contact|właściciel|owner|imię|name)[:\s]+([A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+(?:\s[A-ZĄĆĘŁŃÓŚŹŻ][a-ząćęłńóśźż]+)?)/i
    );
    const contactName = nameMatch?.[1] ?? null;

    return { email, contactName, error: null };
  },
});
