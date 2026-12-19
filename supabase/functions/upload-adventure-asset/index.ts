import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const BUCKET = "adventure-private-assets";
const MAX_BYTES = 8 * 1024 * 1024;

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = new Set([
    "https://jyblox.github.io",
    "https://localhost",
    "capacitor://localhost",
    "http://localhost",
    "http://localhost:3000",
    ...(Deno.env.get("ALLOWED_ORIGINS") ?? "").split(",").map((v) => v.trim()).filter(Boolean),
  ]);
  if (!origin || !allowed.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(status: number, body: Record<string, unknown>, cors: Record<string, string>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function decodeImage(dataUrl: string): { bytes: Uint8Array; mime: string; ext: string } | null {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
  if (!match) return null;
  const mime = match[1];
  const binary = atob(match[2]);
  if (binary.length < 16 || binary.length > MAX_BYTES) return null;
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  const isJpeg = mime === "image/jpeg" && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = mime === "image/png" && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp = mime === "image/webp" && new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  if (!isJpeg && !isPng && !isWebp) return null;
  return { bytes, mime, ext: mime === "image/jpeg" ? "jpg" : mime === "image/png" ? "png" : "webp" };
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  const cors = corsHeaders(origin);
  if (request.method === "OPTIONS") {
    if (origin && !("Access-Control-Allow-Origin" in cors)) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== "POST") return reply(405, { error: "Method not allowed." }, cors);
  if (origin && !("Access-Control-Allow-Origin" in cors)) return reply(403, { error: "Request origin is not allowed." }, {});
  const match = (request.headers.get("Authorization") ?? "").match(/^Bearer\s+(.+)$/i);
  if (!match) return reply(401, { error: "Sign in before uploading photos." }, cors);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return reply(500, { error: "Private photo storage is not configured." }, cors);

  const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await auth.auth.getUser(match[1]);
  if (authError || !authData.user) return reply(401, { error: "Your session expired. Please sign in again." }, cors);

  const raw = await request.text();
  if (raw.length > MAX_BYTES * 1.5) return reply(413, { error: "Choose a photo smaller than 8 MB." }, cors);
  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return reply(400, { error: "Invalid photo upload." }, cors); }
  const dataUrl = typeof payload === "object" && payload !== null && "dataUrl" in payload &&
    typeof (payload as { dataUrl: unknown }).dataUrl === "string"
      ? (payload as { dataUrl: string }).dataUrl : "";
  const image = decodeImage(dataUrl);
  if (!image) return reply(415, { error: "Use a JPEG, PNG, or WebP photo under 8 MB." }, cors);

  const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const objectPath = `${authData.user.id}/drafts/${crypto.randomUUID()}.${image.ext}`;
  const { error: uploadError } = await service.storage.from(BUCKET).upload(
    objectPath, image.bytes, { contentType: image.mime, upsert: false, cacheControl: "3600" },
  );
  if (uploadError) return reply(500, { error: "The photo could not be saved to private storage. Your draft is unchanged." }, cors);

  const { data: signed, error: signError } = await service.storage.from(BUCKET).createSignedUrl(objectPath, 3600);
  if (signError || !signed?.signedUrl) {
    await service.storage.from(BUCKET).remove([objectPath]);
    return reply(500, { error: "The photo was saved but its preview could not be prepared. Please try again." }, cors);
  }
  return reply(201, { ok: true, storagePath: objectPath, signedUrl: signed.signedUrl }, cors);
});
