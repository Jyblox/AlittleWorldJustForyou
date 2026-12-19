import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const encoder = new TextEncoder();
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

function reply(
  status: number,
  body: Record<string, unknown>,
  cors: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function normalizeCode(value: string): string {
  return value.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

async function hashCode(normalized: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`awlmy:${normalized}`),
  );
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");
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

Deno.serve(async (request: Request) => {
  const origin = request.headers.get("Origin");
  const cors = corsHeaders(origin);

  if (request.method === "OPTIONS") {
    if (origin && !("Access-Control-Allow-Origin" in cors)) {
      return new Response(null, { status: 403 });
    }
    return new Response(null, { status: 204, headers: cors });
  }

  if (request.method !== "POST") {
    return reply(405, { error: "Method not allowed." }, cors);
  }
  if (origin && !("Access-Control-Allow-Origin" in cors)) {
    return reply(403, { error: "Request origin is not allowed." }, {});
  }

  const authorization = request.headers.get("Authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) return reply(401, { error: "Sign in to redeem an invitation." }, cors);

  const url = Deno.env.get("SUPABASE_URL");
  const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ??
    Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
  if (!url || !anonKey || !serviceRoleKey) {
    return reply(500, { error: "The invitation service is not configured." }, cors);
  }

  const authClient = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(match[1]);
  if (authError || !authData.user) {
    return reply(401, { error: "Your session is invalid. Please sign in again." }, cors);
  }

  if (!(request.headers.get("Content-Type") ?? "").toLowerCase().startsWith("application/json")) {
    return reply(415, { error: "Expected a JSON request." }, cors);
  }
  const rawBody = await readBodyLimited(request, 2048);
  if (rawBody === null) return reply(413, { error: "Request is too large." }, cors);

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return reply(400, { error: "Enter a valid invitation code." }, cors);
  }

  const code = typeof payload === "object" && payload !== null &&
      "code" in payload && typeof payload.code === "string"
    ? payload.code
    : "";
  const normalized = normalizeCode(code);
  const pattern = new RegExp(`^LOVE[${alphabet}]{12}$`);
  if (!pattern.test(normalized)) {
    return reply(400, { error: "We couldn't redeem that code. Check it and try again." }, cors);
  }

  const service = createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data: allowed, error: limitError } = await service.rpc(
    "consume_invite_attempt",
    { p_user_id: authData.user.id },
  );
  if (limitError) {
    return reply(500, { error: "The invitation service is temporarily unavailable." }, cors);
  }
  if (allowed !== true) {
    await service.rpc("record_security_event", {
      p_event_type: "invite_redeem_rate_limited",
      p_actor_id: authData.user.id,
    });
    return reply(429, { error: "Too many attempts. Please wait and try again." }, cors);
  }

  const codeHash = await hashCode(normalized);
  const { data, error } = await service.rpc("redeem_adventure_invite", {
    p_code_hash: codeHash,
    p_user_id: authData.user.id,
  });
  if (error) {
    return reply(500, { error: "The invitation service is temporarily unavailable." }, cors);
  }
  if (!data || typeof data !== "object") {
    await service.rpc("record_security_event", {
      p_event_type: "invite_redeem_failed",
      p_actor_id: authData.user.id,
    });
    // Intentionally identical for unknown, expired, revoked, and exhausted codes.
    return reply(400, { error: "We couldn't redeem that code. Check it and try again." }, cors);
  }

  const content = (data as Record<string, unknown>).content;
  if (!content || typeof content !== "object" || Array.isArray(content)) {
    return reply(500, { error: "The published adventure is unavailable." }, cors);
  }

  // Defense in depth: even if a malformed publisher stored it in the shared
  // JSON document, never include final-surprise material in this response.
  const recipientContent = { ...(content as Record<string, unknown>) };
  delete recipientContent.finalSurprise;

  await service.rpc("record_security_event", {
    p_event_type: "invite_redeem_succeeded",
    p_actor_id: authData.user.id,
    p_adventure_id: (data as Record<string, unknown>).adventure_id as string,
  });

  return reply(200, {
    ok: true,
    adventure: {
      id: (data as Record<string, unknown>).adventure_id,
      title: (data as Record<string, unknown>).title,
      codePrefix: (data as Record<string, unknown>).code_prefix,
      content: recipientContent,
    },
  }, cors);
});
