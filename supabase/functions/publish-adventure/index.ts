import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const encoder = new TextEncoder();
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function corsHeaders(origin: string | null): HeadersInit {
  const configured = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  if (!origin || !configured.includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(status: number, body: Record<string, unknown>, cors: HeadersInit): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function authenticatedUser(request: Request) {
  const authorization = request.headers.get("Authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const url = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if (!url || !key) return null;
  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(match[1]);
  return error || !data.user ? null : data.user;
}

function containsInlineImage(value: unknown): boolean {
  if (typeof value === "string") return /^data:image\//i.test(value);
  if (Array.isArray(value)) return value.some(containsInlineImage);
  if (value && typeof value === "object") {
    return Object.values(value).some(containsInlineImage);
  }
  return false;
}

function normalizeCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

async function hashCode(code: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`awlmy:${normalizeCode(code)}`),
  );
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (byte) => alphabet[byte & 31]).join("");
  return `LOVE-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  const cors = corsHeaders(origin);
  if (request.method === "OPTIONS") {
    if (origin && !("Access-Control-Allow-Origin" in cors)) return new Response(null, { status: 403 });
    return new Response(null, { status: 204, headers: cors });
  }
  if (request.method !== "POST") return reply(405, { error: "Method not allowed." }, cors);
  if (origin && !("Access-Control-Allow-Origin" in cors)) {
    return reply(403, { error: "Request origin is not allowed." }, {});
  }

  const user = await authenticatedUser(request);
  if (!user) return reply(401, { error: "Sign in before publishing." }, cors);

  const url = Deno.env.get("SUPABASE_URL");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !serviceKey) return reply(500, { error: "Publishing is not configured." }, cors);

  const rawBody = await request.text();
  if (rawBody.length > 1_000_000) return reply(413, { error: "Adventure content is too large." }, cors);

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return reply(400, { error: "Invalid publishing request." }, cors);
  }

  const input = typeof payload === "object" && payload !== null &&
      "adventure" in payload ? (payload as { adventure: unknown }).adventure : null;
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return reply(400, { error: "Adventure content is required." }, cors);
  }

  const source = input as Record<string, unknown>;
  const meta = source.meta as Record<string, unknown> | undefined;
  const people = source.people as Record<string, unknown> | undefined;
  const finalSurprise = source.finalSurprise;
  if (
    !meta || typeof meta.title !== "string" || meta.title.trim().length < 1 ||
    meta.title.trim().length > 120 || !people ||
    typeof people.creatorName !== "string" || typeof people.recipientName !== "string" ||
    !finalSurprise || typeof finalSurprise !== "object"
  ) {
    return reply(400, { error: "Complete the adventure title, names, and final surprise before publishing." }, cors);
  }

  if (containsInlineImage(input)) {
    return reply(422, {
      error: "Photo uploads must be saved to private adventure storage before publishing. Your draft has not been changed.",
    }, cors);
  }

  const recipientContent = { ...source };
  delete recipientContent.finalSurprise;

  const adventureId = crypto.randomUUID();
  const publishedAt = new Date().toISOString();
  const safeMeta = {
    ...meta,
    id: adventureId,
    status: "published",
    publishedAt: Date.now(),
    updatedAt: Date.now(),
  };
  const safeContent = { ...recipientContent, meta: safeMeta };

  const service = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: adventureError } = await service.from("adventures").insert({
    id: adventureId,
    created_by: user.id,
    title: meta.title.trim(),
    content: safeContent,
    status: "published",
    published_at: publishedAt,
  });
  if (adventureError) {
    return reply(500, { error: "The adventure could not be published. Your draft is unchanged." }, cors);
  }

  const { error: surpriseError } = await service.from("adventure_surprises").insert({
    adventure_id: adventureId,
    content: finalSurprise,
  });
  if (surpriseError) {
    await service.from("adventures").delete().eq("id", adventureId);
    return reply(500, { error: "The private surprise could not be saved. Nothing was published." }, cors);
  }

  const code = createCode();
  const codeHash = await hashCode(code);
  const normalized = normalizeCode(code);
  const { error: inviteError } = await service.from("adventure_invite_codes").insert({
    adventure_id: adventureId,
    code_hash: codeHash,
    code_prefix: `LOVE…${normalized.slice(-4)}`,
    max_uses: 1,
  });
  if (inviteError) {
    await service.from("adventure_surprises").delete().eq("adventure_id", adventureId);
    await service.from("adventures").delete().eq("id", adventureId);
    return reply(500, { error: "An invitation could not be created. Nothing was published." }, cors);
  }

  // Plaintext code is returned once and is never stored or logged.
  return reply(201, {
    ok: true,
    adventureId,
    publishedAt,
    invitationCode: code,
  }, cors);
});
