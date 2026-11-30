<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Project notes

- One sheet, one note. No accounts, themes, font picker or note list.
- Ink jitter is seeded per character index (`src/lib/random.ts`). Never re-randomize on render.
- Text is captured by a hidden textarea and drawn by `TypedText`. Don't add a visible textarea.
- `OPENAI_API_KEY` is read only in `src/app/api/`. Never expose it to the browser or commit it.
- The app must keep working without a key (typing, sealing, sharing, saving).
- Before finishing: `npm test && npm run typecheck && npm run build`.
