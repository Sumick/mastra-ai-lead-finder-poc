import { Mastra } from "@mastra/core/mastra";
import { LibSQLStore } from "@mastra/libsql";
import { crmAgent } from "./agents/crmAgent";

export const mastra = new Mastra({
  agents: { crmAgent },
  storage: new LibSQLStore({
    id: "mastra-storage",
    url: process.env.DATABASE_URL ?? "file:./mastra.db",
  }),
});
