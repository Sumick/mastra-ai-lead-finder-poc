# devjs-mastra-app

Conversational CRM starter — **Next.js 15** + **Mastra AI** + **Convex**.

| Layer | Role |
|-------|------|
| Next.js 15 (App Router) | Frontend + API routes |
| Mastra (`@mastra/core`, `@mastra/ai-sdk`) | Agent orchestration, tool-calling, memory |
| AI SDK v6 (`ai`, `@ai-sdk/react`) | Streaming chat UI (`useChat` + `DefaultChatTransport`) |
| Convex | Reactive backend database, real-time queries |

## Stack

- `POST /api/chat` → `handleChatStream` (Mastra) → streams to `useChat` (AI SDK v6)
- Mastra tools call Convex via `fetchQuery`/`fetchMutation` from `convex/nextjs`
- Frontend subscribes to Convex data via `ConvexProvider` for real-time updates
- Agent memory persisted in local LibSQL (`mastra.db`) — swap for Turso in production

## Setup

```bash
# 1. Copy env file and fill in your keys
cp .env.example .env.local

# 2. Add your OpenAI API key to .env.local
# OPENAI_API_KEY=sk-...
# NEXT_PUBLIC_CONVEX_URL is already set by `npx convex dev`
```

## Development

Run Next.js and Convex in separate terminals:

```bash
# Terminal 1 — Next.js
npm run dev

# Terminal 2 — Convex (syncs schema + functions to cloud)
npm run dev:convex
```

Open [http://localhost:3000](http://localhost:3000).

## Project structure

```
app/
  api/chat/route.ts          ← POST handler: Mastra handleChatStream
  layout.tsx                 ← ConvexClientProvider wrapper
  page.tsx                   ← renders ChatUI

components/
  ChatUI.tsx                 ← useChat (AI SDK v6) + DefaultChatTransport
  ConvexClientProvider.tsx   ← ConvexProvider client setup

src/mastra/
  index.ts                   ← Mastra instance (agents + LibSQL storage)
  agents/crmAgent.ts         ← gpt-5.4 agent with memory
  tools/convexTool.ts        ← placeholder tool (wire fetchQuery here)

convex/
  schema.ts                  ← Convex schema (threads placeholder)
  threads.ts                 ← list + create queries/mutations
```

## Wiring a Mastra tool to Convex

```typescript
// src/mastra/tools/convexTool.ts
import { fetchQuery } from "convex/nextjs";
import { api } from "@/convex/_generated/api";

// Inside execute:
const threads = await fetchQuery(api.threads.list, { resourceId: inputData.resourceId });
```

## Production notes

- **Mastra memory**: swap `file:./mastra.db` for a [Turso](https://turso.tech) `libsql://` URL via `DATABASE_URL`
- **Convex**: deploy with `npx convex deploy`
