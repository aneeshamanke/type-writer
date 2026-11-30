<div align="center">

# 🖋️ Typewriter Notes

**One sheet of paper. One note at a time.**<br>
Hear the clack, watch the ink hit aged paper, and finish with a wax seal.

<img src="docs/typewriter.png" alt="A sage-green typewriter with a to-do list on the paper" width="640">

`Next.js` · `React` · `TypeScript` · `Framer Motion` · `Web Audio`

</div>

---

## ✨ What it does

- ⌨️ **Type** on your keyboard or tap the keys. Each stroke clacks, Return dings.
- 📜 **Roll** the paper with the right-hand platen knob.
- 🔍 **Expand** the sheet to full screen.
- 🔴 **Seal** it with red wax.
- 📤 **Share** it as a PNG.
- 💾 **Keep it**: your note is saved in your browser.
- 🎙️ **Speak** and watch your words type themselves *(needs an OpenAI key)*.
- ✅ **To-dos**: sort a note into categorized tasks *(needs an OpenAI key)*.

## 🚀 Quick start (no API key needed)

You need [Node.js](https://nodejs.org) 22.18 or newer.

```sh
git clone https://github.com/aneeshamanke/type-writer.git
cd type-writer
npm install
npm run dev -- -H localhost
```

Open **http://localhost:3000** and start typing.

## 🕯️ How to use it

| Step | Do this |
|---|---|
| 1. Write | Just type. Return starts a new line. A sheet holds 24 lines of 40 characters. |
| 2. Roll | Drag the right knob up or down (or focus it and use the arrow keys). |
| 3. Look | Click the paper or **View sheet**. |
| 4. Seal | Click **Seal it**. A sealed sheet is locked. |
| 5. Send | Click **Share** to use your share sheet or download the image. |
| 6. Start over | **New sheet**, then confirm. This discards the current note. |

Use the **Sound on / off** button at the top right to mute.

<div align="center">
<img src="docs/sealed-sheet.png" alt="An exported sheet with a red wax seal" width="320">
</div>

## 🔑 With or without an API key

| Feature | Without a key | With an OpenAI key |
|---|:---:|:---:|
| Type, sounds, paper roll | ✅ | ✅ |
| Seal, share, save | ✅ | ✅ |
| **Speak** (voice to paper) | ❌ | ✅ |
| **To-dos** (categorize) | ❌ | ✅ |

Without a key, those two buttons show a message saying the key isn't set. Everything else works.

To turn them on:

```sh
cp .env.example .env.local   # then paste your key into .env.local
```

Restart the dev server. `.env.local` is gitignored, and the key is only read by the server.
OpenAI bills these calls to your account (`gpt-4o-mini-transcribe` and `gpt-5.4-mini`).

## 🤖 Working on it with Claude Code or Codex

You can run and change this project with a coding agent. Both let you sign in with an account
(a Claude or ChatGPT plan) in place of an API key. That sign-in is for the agent only: it does not
switch on **Speak** or **To-dos** inside the app.

**Claude Code**

```sh
npm install -g @anthropic-ai/claude-code
cd type-writer
claude
```

**Codex**

```sh
npm install -g @openai/codex
cd type-writer
codex
```

Project rules for agents are in [`AGENTS.md`](AGENTS.md) (`CLAUDE.md` points to it).

Prompts to try:

> Run the app and tell me how to open it.

> Make the Return bell softer and longer.

> Add a very quiet machine hum under everything, controlled by the mute button.

> The wax seal should bounce more when it lands.

## 🗂️ Project layout

```
src/
  app/          page, styles, and the two server routes (api/transcribe, api/categorize)
  screens/      the typewriter and the full-screen sheet
  components/   machine, keys, paper, inked text, wax seal, to-do list
  state/        saved note, sounds, dictation
  lib/          carriage wrapping, paper texture, seeded jitter
```

## 🧪 Checks

```sh
npm test && npm run typecheck && npm run build
```

## ☁️ Deploying

It's a standard Next.js app, so you can import the repo into [Vercel](https://vercel.com).

> [!WARNING]
> The two API routes have **no login or rate limit**. If you add `OPENAI_API_KEY` to a deployment,
> protect the URL first, or anyone who finds it can spend your credit.

## 📝 Good to know

- Notes live in one browser. There is no sync between devices yet.
- The microphone only works on `localhost` or HTTPS.
- Developed and checked in Chrome. Safari, Firefox and real phones are untested.

## 📄 License

[MIT](LICENSE)
