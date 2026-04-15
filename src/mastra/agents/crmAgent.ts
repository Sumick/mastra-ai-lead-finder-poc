import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

const storage = new LibSQLStore({
  id: "mastra-storage",
  url: process.env.DATABASE_URL ?? "file:./mastra.db",
});

export const crmAgent = new Agent({
  id: "crm-agent",
  name: "CRM Agent",
  instructions: `You are a conversational CRM assistant. 
Help users manage their contacts, deals, and activities.
When using tools, always confirm the action taken with the user.`,
  model: "openai/gpt-5.4",
  tools: {},
  memory: new Memory({ storage }),
});
