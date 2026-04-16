<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

<!-- context7-docs-start -->
## Fetch current docs before planning or coding

APIs in this project evolve fast — training data is often stale. Use Context7 when:
- planning a new feature
- unsure about an API signature, hook, or config option
- hitting unexpected behaviour that might be a version difference

```bash
npx ctx7@latest library <name>           # resolve library ID
npx ctx7@latest docs <libraryId> <query> # fetch focused docs
```

| Tool | Library ID |
|------|-----------|
| Next.js | `/vercel/next.js` |
| Mastra AI | `/mastra-ai/mastra` |
| AI SDK | `/vercel/ai` |
| React | `/facebook/react` |

Skip for: simple styling tweaks, copy changes, pure refactors within existing patterns.
<!-- context7-docs-end -->

<!-- convex-ai-start -->
This project uses [Convex](https://convex.dev) as its backend.

When working on Convex code, **always read `convex/_generated/ai/guidelines.md` first** for important guidelines on how to correctly use Convex APIs and patterns. The file contains rules that override what you may have learned about Convex from training data.

Convex agent skills for common tasks can be installed by running `npx convex ai-files install`.
<!-- convex-ai-end -->
