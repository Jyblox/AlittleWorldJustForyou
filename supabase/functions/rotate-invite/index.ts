import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function corsHeaders(origin: string | null): Record<string, string> {
  const configured = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",").map((value) => value.trim()).filter(Boolean);
  let allowed = Boolean(origin && configured.includes(origin));

  // Vercel creates a distinct hostname for each deployment. Allow only this
  // app's HTTPS deployment hostnames, not every *.vercel.app site.
  if (origin && !allowed) {
    try {
      const parsed = new URL(origin);
      const host = parsed.hostname.toLowerCase();
      allowed = parsed.protocol === "https:" && (
        host === "alittle-world-just-foryou.vercel.app" ||
        (host.startsWith("alittle-world-just-foryou-") && host.endsWith(".vercel.app"))
      );
    } catch {
      allowed = false;
    }
  }

  if (!allowed || !origin) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-retry-count, traceparent, tracestate, baggage",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}

function reply(status: number, body: Record<string, unknown>, cors: Record<string, string>): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

async function readBodyLimited(request: Request, limit: number): Promise<string | null> {
  const reader = request.body?.getReader();
  if (!reader) return "";
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limit) {
        await reader.cancel();
        return null;
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(bytes);
}

function createCode(): string {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const chars = Array.from(bytes, (byte) => alphabet[byte & 31]).join("");
  return `LOVE-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

async function hashCode(code: string): Promise<string> {
  const normalized = code.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(`awlmy:${normalized}`),
  );
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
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

  const token = request.headers.get("Authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return reply(401, { error: "Sign in to manage invitations." }, cors);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceKey) return reply(500, { error: "Invitation management is not configured." }, cors);

  const auth = createClient(url, anonKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data: authData, error: authError } = await auth.auth.getUser(token);
  if (authError || !authData.user) return reply(401, { error: "Your session is invalid. Please sign in again." }, cors);

  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().startsWith("application/json")) {
    return reply(415, { error: "Expected a JSON request." }, cors);
  }
  const raw = await readBodyLimited(request, 2048);
  if (raw === null) return reply(413, { error: "Request is too large." }, cors);

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return reply(400, { error: "Invalid invitation request." }, cors);
  }
  const adventureId = typeof body === "object" && body !== null &&
      "adventureId" in body && typeof body.adventureId === "string"
    ? body.adventureId
    : "";
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(adventureId)) {
    return reply(400, { error: "Invalid invitation request." }, cors);
  }

  const code = createCode();
  const normalized = code.replace(/[^A-Z0-9]/g, "");
  const service = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await service.rpc("rotate_adventure_invite", {
    p_adventure_id: adventureId,
    p_owner_id: authData.user.id,
    p_code_hash: await hashCode(code),
    p_code_prefix: `LOVE…${normalized.slice(-4)}`,
  });
  if (error) return reply(500, { error: "The invitation could not be regenerated." }, cors);
  if (!data || typeof data !== "object" || !("invite_id" in data)) {
    return reply(404, { error: "The adventure could not be found." }, cors);
  }

  await service.rpc("record_security_event", {
    p_event_type: "invite_rotated",
    p_actor_id: authData.user.id,
    p_adventure_id: adventureId,
  });

  return reply(200, {
    ok: true,
    inviteId: (data as Record<string, unknown>).invite_id,
    invitationCode: code,
  }, cors);
});
