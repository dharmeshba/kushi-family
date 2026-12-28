import { z } from "zod";
import { dialCall } from "@/lib/calls";
import { fail, memberFor } from "@/lib/session";

const HOST = "https://apps.sarvam.ai/api/app-runtime/";

/**
 * Gives his phone a one-time address for a live call with Meena on Sarvam Voice Agents. The SDK asks for it here, so
 * the key stays on the server. The path starts with the id of the call he holds minutes for. The SDK adds an agent to
 * the path too, but which one is called is decided here, never by the phone.
 * On any error the phone uses our own Meena instead.
 */
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const m = await memberFor("husband");
  if (!m) return fail(401, "signed out");
  const { SARVAM_AGENT_KEY, SARVAM_ORG_ID, SARVAM_WORKSPACE_ID, SARVAM_APP_ID, SARVAM_APP_VERSION } = process.env;
  if (!SARVAM_AGENT_KEY || !SARVAM_ORG_ID || !SARVAM_WORKSPACE_ID || !SARVAM_APP_ID || !SARVAM_APP_VERSION) return fail(503, "no agent");
  const { path: [id] } = await params;
  if (!z.uuid().safeParse(id).success || !(await dialCall(id))) return fail(409, "no call");
  const url = `${HOST}orgs/${SARVAM_ORG_ID}/workspaces/${SARVAM_WORKSPACE_ID}/apps/${SARVAM_APP_ID}/url?interaction_type=call&version=${SARVAM_APP_VERSION}`;
  try {
    const r = await fetch(url, { headers: { "X-API-Key": SARVAM_AGENT_KEY }, signal: AbortSignal.timeout(8000), cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    const { url: address, reference_id } = await r.json();
    return Response.json({ url: address, reference_id }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    console.error("call address failed:", (e as Error).message);
    return fail(502, "agent");
  }
}
