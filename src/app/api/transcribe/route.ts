// Server only: the OpenAI key never reaches the browser.
const MAX_BYTES = 4 * 1024 * 1024; // under Vercel's request body limit

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return fail("OPENAI_API_KEY is not set on the server.", 500);

  const type = request.headers.get("content-type") ?? "";
  if (!type.startsWith("audio/")) return fail("Expected audio.", 415);
  const audio = await request.arrayBuffer();
  if (!audio.byteLength) return fail("The recording was empty.", 400);
  if (audio.byteLength > MAX_BYTES) return fail("That recording is too long.", 413);

  const extension = type.includes("mp4") ? "mp4" : type.includes("ogg") ? "ogg" : type.includes("wav") ? "wav" : "webm";
  const form = new FormData();
  form.append("file", new Blob([audio], { type }), `note.${extension}`);
  form.append("model", "gpt-4o-mini-transcribe");

  const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: form,
  });
  if (!response.ok) {
    console.error("transcribe failed", response.status);
    return fail("Transcription failed. Try again.", 502);
  }
  const { text } = await response.json();
  return Response.json({ text: String(text ?? "").trim() });
}
