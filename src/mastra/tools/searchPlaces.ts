import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const PlaceResult = z.object({
  name: z.string(),
  address: z.string(),
  phone: z.string(),
  website: z.string(),
});

export const searchPlaces = createTool({
  id: "search-places",
  description:
    "Wyszukuje firmy po typie i mieście przez Google Places API v2. Zwraca max 10 wyników z nazwą, adresem, telefonem i stroną www.",
  inputSchema: z.object({
    businessType: z.string().describe("Typ biznesu, np. 'barber', 'salon fryzjerski'"),
    city: z.string().describe("Miasto, np. 'Kraków'"),
  }),
  outputSchema: z.object({
    places: z.array(PlaceResult),
  }),
  execute: async ({ businessType, city }) => {
    const apiKey = process.env.GOOGLE_PLACES_API_KEY;
    if (!apiKey) throw new Error("GOOGLE_PLACES_API_KEY nie jest ustawiony");

    const response = await fetch(
      "https://places.googleapis.com/v1/places:searchText",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Goog-Api-Key": apiKey,
          "X-Goog-FieldMask":
            "places.displayName,places.formattedAddress,places.nationalPhoneNumber,places.websiteUri",
        },
        body: JSON.stringify({
          textQuery: `${businessType} ${city}`,
          maxResultCount: 10,
          languageCode: "pl",
        }),
      }
    );

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      throw new Error(
        `Google Places API błąd ${response.status}: ${(err as { error?: { message?: string } })?.error?.message ?? response.statusText}`
      );
    }

    const data = (await response.json()) as {
      places?: Array<{
        displayName?: { text?: string };
        formattedAddress?: string;
        nationalPhoneNumber?: string;
        websiteUri?: string;
      }>;
    };

    const places = (data.places ?? []).map((p) => ({
      name: p.displayName?.text ?? "",
      address: p.formattedAddress ?? "",
      phone: p.nationalPhoneNumber ?? "",
      website: p.websiteUri ?? "",
    }));

    return { places };
  },
});
