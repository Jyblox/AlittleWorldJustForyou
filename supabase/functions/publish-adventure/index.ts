import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const encoder = new TextEncoder();
const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function corsHeaders(origin: string | null): Record<string, string> {
  // Explicitly allow the public GitHub Pages site and Capacitor/local app origins.
  // Keep ALLOWED_ORIGINS available for any additional trusted preview origins.
  const builtIn = [
    "https://jyblox.github.io",
    "https://localhost",
    "capacitor://localhost",
    "http://localhost",
    "http://localhost:3000",
  ];
  const configured = (Deno.env.get("ALLOWED_ORIGINS") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  const allowed = new Set([...builtIn, ...configured]);
  if (!origin || !allowed.has(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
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

                                                                              
const ASSET_BUCKET = "adventure-private-assets";
function collectAssetPaths(value: unknown, output = new Set<string>()): Set<string> {
  if (Array.isArray(value)) for (const item of value) collectAssetPaths(item, output);
  else if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.storagePath === "string") output.add(record.storagePath);
    if (typeof record.photoStoragePath === "string") output.add(record.photoStoragePath);
    for (const item of Object.values(record)) collectAssetPaths(item, output);
  }
  return output;
}
function rewriteAssetPaths(value: unknown, paths: Map<string, string>): unknown {
  if (Array.isArray(value)) return value.map((item) => rewriteAssetPaths(item, paths));
  if (!value || typeof value !== "object") return value;
  const source = value as Record<string, unknown>;
  const result: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(source)) result[key] = rewriteAssetPaths(item, paths);
  const sourcePath = typeof source.storagePath === "string" ? source.storagePath
    : typeof source.photoStoragePath === "string" ? source.photoStoragePath : null;
  if (sourcePath && paths.has(sourcePath)) {
    const permanentPath = paths.get(sourcePath)!;
    if (typeof source.storagePath === "string") result.storagePath = permanentPath;
    if (typeof source.photoStoragePath === "string") result.photoStoragePath = permanentPath;
    for (const key of ["src", "image", "photoSrc"]) if (typeof source[key] === "string") result[key] = permanentPath;
  }
  return result;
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

                                                                                                                                                                                                                                            if (!(request.headers.get("Content-Type") ?? "").toLowerCase().startsWith("application/json")) {
                                                                                                                                                                                                                                                return reply(415, { error: "Expected a JSON request." }, cors);
                                                                                                                                                                                                                                                  }
                                                                                                                                                                                                                                                    const rawBody = await readBodyLimited(request, 1_000_000);
                                                                                                                                                                                                                                                      if (rawBody === null) return reply(413, { error: "Adventure content is too large." }, cors);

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

                                                                                                                                                                                                                                                                                                                                            const service = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const adventureId = crypto.randomUUID();
  const assetPaths = [...collectAssetPaths(input)];
  for (const path of assetPaths) {
    const parts = path.split("/");
    if (path.includes("..") || path.startsWith("/") || parts.some((part) => !part)) {
      return reply(400, { error: "A photo path is invalid. Re-upload it and try again." }, cors);
    }
    const isDraftUpload = parts.length === 3 && parts[0] === user.id && parts[1] === "drafts";
    let isOwnedPublishedAsset = false;
    if (!isDraftUpload && parts.length === 2 && /^[0-9a-f-]{36}$/i.test(parts[0])) {
      const { data: owned } = await service.from("adventures").select("id")
        .eq("id", parts[0]).eq("created_by", user.id).maybeSingle();
      isOwnedPublishedAsset = Boolean(owned?.id);
    }
    if (!isDraftUpload && !isOwnedPublishedAsset) {
      return reply(400, { error: "A photo does not belong to this signed-in account. Re-upload it and try again." }, cors);
    }
  }

  const downloaded: Array<{ path: string; blob: Blob }> = [];
  for (const path of assetPaths) {
    const { data: blob, error } = await service.storage.from(ASSET_BUCKET).download(path);
    if (error || !blob) return reply(400, { error: "A saved photo could not be found. Re-upload it and try again." }, cors);
    downloaded.push({ path, blob });
  }

  const permanentPaths = new Map<string, string>();
  const createdPaths: string[] = [];
  for (const asset of downloaded) {
    const extension = asset.blob.type === "image/png" ? "png" : asset.blob.type === "image/webp" ? "webp" : "jpg";
    const permanentPath = `${adventureId}/${crypto.randomUUID()}.${extension}`;
    const { error } = await service.storage.from(ASSET_BUCKET).upload(
      permanentPath, asset.blob, { contentType: asset.blob.type || "image/jpeg", upsert: false },
    );
    if (error) {
      if (createdPaths.length) await service.storage.from(ASSET_BUCKET).remove(createdPaths);
      return reply(500, { error: "A private photo could not be prepared for publishing. Your draft is unchanged." }, cors);
    }
    permanentPaths.set(asset.path, permanentPath);
    createdPaths.push(permanentPath);
  }

  const recipientContent = rewriteAssetPaths({ ...source }, permanentPaths) as Record<string, unknown>;
  delete recipientContent.finalSurprise;
  const safeMeta = { ...meta, status: "published", publishedAt: Date.now(), updatedAt: Date.now() };
  const safeContent = { ...recipientContent, meta: safeMeta };
  const safeSurprise = rewriteAssetPaths(finalSurprise, permanentPaths);

  const code = createCode();
  const codeHash = await hashCode(code);
  const normalized = normalizeCode(code);
  const { data: publication, error: publishError } = await service.rpc("publish_adventure_with_id", {
    p_adventure_id: adventureId,
    p_owner_id: user.id,
    p_title: meta.title.trim(),
    p_content: safeContent,
    p_surprise: safeSurprise,
    p_code_hash: codeHash,
    p_code_prefix: `LOVE…${normalized.slice(-4)}`,
  });
  if (publishError || !publication) {
    if (createdPaths.length) await service.storage.from(ASSET_BUCKET).remove(createdPaths);
    return reply(500, { error: "The adventure could not be published. Your draft is unchanged." }, cors);
  }
  const draftUploads = assetPaths.filter((path) => path.startsWith(`${user.id}/drafts/`));
  if (draftUploads.length) await service.storage.from(ASSET_BUCKET).remove(draftUploads);

  await service.rpc("record_security_event", {
                                                                                                                                                                                                                                                                                                                                                                                                                            p_event_type: "adventure_published",
                                                                                                                                                                                                                                                                                                                                                                                                                                p_actor_id: user.id,
                                                                                                                                                                                                                                                                                                                                                                                                                                    p_adventure_id: publication.adventure_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                      });

                                                                                                                                                                                                                                                                                                                                                                                                                                        // Plaintext code is returned once and is never stored or logged.
                                                                                                                                                                                                                                                                                                                                                                                                                                          const assetResults: Array<{ from: string; storagePath: string; signedUrl: string | null }> = [];
  for (const [from, storagePath] of permanentPaths.entries()) {
    const { data } = await service.storage.from(ASSET_BUCKET).createSignedUrl(storagePath, 3600);
    assetResults.push({ from, storagePath, signedUrl: data?.signedUrl ?? null });
  }

  return reply(201, {
                                                                                                                                                                                                                                                                                                                                                                                                                                              ok: true,
                                                                                                                                                                                                                                                                                                                                                                                                                                                  adventureId: publication.adventure_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                      inviteId: publication.invite_id,
                                                                                                                                                                                                                                                                                                                                                                                                                                                          publishedAt: publication.published_at,
                                                                                                                                                                                                                                                                                                                                                                                                                                                              invitationCode: code,
    assets: assetResults,
                                                                                                                                                                                                                                                                                                                                                                                                                                                                }, cors);
                                                                                                                                                                                                                                                                                                                                                                                                                                                                });