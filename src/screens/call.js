// A live call with Meena on Sarvam Voice Agents, used only on the help screen. She answers without our checks,
// so every finished line goes to our server, and an unsafe one ends the call.
import { api } from "./kit";

const LANGUAGE = { en: "English", hi: "Hindi", ta: "Tamil", te: "Telugu", kn: "Kannada", ml: "Malayalam" };

/**
 * Starts a call from a tap. on: { line(who, text), speaking(yes), end(stop) }.
 * end() runs once, when the call is over: stop is undefined after a normal end, or { reply, audio, audioType } when a
 * check ended it; reply is missing if the check itself could not run. Throws if the call cannot start, also when today's minutes are used up.
 * Returns a function that hangs up.
 */
export async function startCall({ lang, name, wife }, on) {
  // Asked first, because the SDK connects even when the microphone is refused.
  (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop());
  const { ConversationAgent, BrowserAudioInterface, InteractionType, AgentState } = await import("@sarvam/voice-agents-sdk/browser");
  const { id, minutes } = await api("husband/call", {});
  // keepalive: also sent when he closes the app during the call.
  const release = () => api("husband/hangup", undefined, { method: "POST", keepalive: true, headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) }).catch(() => {});
  const his = [];
  let over = false, live = false, timer;

  async function finish(stop) {
    if (over) return;
    over = true;
    clearTimeout(timer);
    removeEventListener("pagehide", gone);
    release();
    await agent.stop().catch(() => {});
    if (live) on.end(stop);
  }
  const gone = () => finish();
  addEventListener("pagehide", gone);
  async function check(who, text) {
    const earlier = his.slice(-2);
    if (who === "him") his.push(text);
    try {
      const { stop } = await api("husband/guard", { who, text, earlier });
      if (stop) finish(stop);
    } catch { finish({}); }
  }

  const agent = new ConversationAgent({
    apiKey: "", // our server adds it
    baseUrl: location.origin + `/api/call/${id}/`,
    config: {
      org_id: "kushi", workspace_id: "kushi", app_id: "meena", // the server decides the real ones
      // A new identity for each call, so Sarvam's logs do not tie his calls together or to him.
      user_identifier: crypto.randomUUID(), user_identifier_type: "custom",
      interaction_type: InteractionType.CALL, input_sample_rate: 16000, output_sample_rate: 16000,
      initial_language_name: LANGUAGE[lang],
      agent_variables: { name, wife: wife ?? "" },
    },
    audioInterface: new BrowserAudioInterface(),
    async transcriptCallback(m) {
      const who = m.role === "bot" ? "meena" : "him", text = m.content?.trim().slice(-1000);
      if (over || !text) return;
      on.line(who, text);
      check(who, text);
    },
    async stateCallback(s) { if (!over) on.speaking(s === AgentState.SPEAKING); },
    async endCallback() { finish(); },
  });
  try {
    await agent.start();
    if (!(await agent.waitForConnect(10))) throw new Error("no connection");
    if (over) throw new Error("ended early");
  } catch (e) {
    await finish();
    throw e;
  }
  live = true;
  timer = setTimeout(finish, minutes * 60_000 - 5000); // Sarvam bills whole minutes
  return () => finish();
}
