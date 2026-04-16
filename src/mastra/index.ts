import { Mastra } from "@mastra/core/mastra";
import { LibSQLStore } from "@mastra/libsql";
import { leadAgent } from "./agents/leadAgent";

export const mastra = new Mastra({
  agents: { leadAgent },
  storage: new LibSQLStore({
    id: "mastra-storage",
    url: process.env.DATABASE_URL ?? "file:./mastra.db",
  }),
});
