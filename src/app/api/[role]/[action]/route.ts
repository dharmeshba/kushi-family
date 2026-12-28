import { z } from "zod";
import { BadRequest, MAX_BODY, guard, turn } from "../../../../../agent/meena.mjs";
import { endCall, holdCall } from "@/lib/calls";
import { sql } from "@/lib/db";
import { atRisk, record, stateFor } from "@/lib/family";
import { lang, name, phone, picks, push, read } from "@/lib/input";
import { textInvite } from "@/lib/sms";
import { fail, hash, limited, memberFor, signOut, token, type Member } from "@/lib/session";

type Handler = (m: Member, req: Request) => Promise<Response | void>;
const on = z.object({ on: z.boolean() });
const words = z.string().trim().min(1).max(1000);
const said = z.object({ who: z.enum(["him", "meena"]), text: words, earlier: z.array(words).max(2) });

const NONE = { "cache-control": "no-store" };

const both: Record<string, Handler> = {
  async picks(m, req) {
    const b = await read(req, picks);
    if (b instanceof Response) return b;
    await sql.begin(async (tx) => {
      await tx`select 1 from families where id = ${m.family_id} for update`;
      await tx`delete from picks where family_id = ${m.family_id} and role = ${m.role}`;
      await tx`insert into picks ${tx(b.goals.map((goal, i) => ({ family_id: m.family_id, role: m.role, place: i + 1, goal })))}`;
    });
  },
  async lang(m, req) {
    const b = await read(req, z.object({ lang }));
    if (b instanceof Response) return b;
    await sql`update members set lang = ${b.lang} where id = ${m.id}`;
  },
  async push(m, req) {
    const b = await read(req, push);
    if (b instanceof Response) return b;
    await sql`update members set push = ${sql.json(b)}, muted = false where id = ${m.id}`;
  },
  async mute(m, req) {
    const b = await read(req, on);
    if (b instanceof Response) return b;
    await sql`update members set muted = ${b.on} where id = ${m.id}`;
  },
  /** He takes the whole family's data with him. She takes her own goals and the voice notes. */
  async leave(m) {
    if (m.role === "husband") await sql`delete from families where id = ${m.family_id}`;
    else await sql.begin(async (tx) => {
      await tx`delete from members where id = ${m.id}`;
      await tx`delete from picks where family_id = ${m.family_id} and role = 'wife'`;
      await tx`delete from notes where family_id = ${m.family_id}`;
    });
    await signOut(m.role);
    return Response.json({ left: true });
  },
};

const his: Record<string, Handler> = {
  /** Makes her link and texts it to her. A new link replaces the last one. */
  async invite(m, req) {
    if (limited(`invite:${m.family_id}`, 10)) return fail(429, "slow");
    const b = await read(req, z.object({ name, phone }));
    if (b instanceof Response) return b;
    const [wife] = await sql`select 1 from members where family_id = ${m.family_id} and role = 'wife'`;
    if (wife) return fail(409, "joined");
    const code = token(12);
    await sql.begin(async (tx) => {
      await tx`update families set wife_name = ${b.name}, wife_phone = ${b.phone} where id = ${m.family_id}`;
      await tx`delete from invites where family_id = ${m.family_id}`;
      await tx`insert into invites (code_hash, family_id, expires_at) values (${hash(code)}, ${m.family_id}, now() + interval '7 days')`;
    });
    const path = `/join/${code}`;
    return Response.json({ path, texted: await textInvite(b.phone, path, m) });
  },
  async begin(m) {
    await sql`update families set started_on = (now() at time zone 'Asia/Kolkata')::date where id = ${m.family_id} and started_on is null`;
  },
  /** Yellow is not accepted here: only a finished talk with Meena gives it. */
  async day(m, req) {
    const b = await read(req, z.object({ drank: z.boolean() }));
    if (b instanceof Response) return b;
    if (!(await record(m, b.drank ? "red" : "green"))) return fail(409, "not started");
  },
  /** Test mode: no money moves. Closed to a man whose hands shake, and after the first day is recorded. */
  async deposit(m) {
    const [own] = await sql<{ private: { shake?: string } }[]>`select private from members where id = ${m.id}`;
    if (atRisk(own.private)) return fail(403, "doctor first");
    const done = await sql`update families set deposit = 'test_paid' where id = ${m.family_id} and deposit = 'none'
      and not exists (select 1 from days where family_id = ${m.family_id}) returning id`;
    if (!done.length) return fail(409, "too late");
  },
  async plan(m, req) {
    const b = await read(req, on);
    if (b instanceof Response) return b;
    await sql`update families set plan = ${b.on} where id = ${m.family_id}`;
  },
  /** One turn with Meena. Nothing he says is stored: only the day's colour, once the talk is finished. */
  async talk(m, req) {
    if (limited(`talk:${m.family_id}`, 40)) return fail(429, "slow");
    if (Number(req.headers.get("content-length") ?? MAX_BODY + 1) > MAX_BODY) return fail(413, "size");
    const body = await req.json().catch(() => null);
    const [wife] = await sql`select coalesce(w.name, f.wife_name) as name from families f left join members w on w.family_id = f.id and w.role = 'wife' where f.id = ${m.family_id}`;
    try {
      const r = await turn({ ...body, lang: m.lang, name: m.name, wife: wife.name });
      if (body.mode === "reflect" && r.state !== "continue") await record(m, "yellow");
      return Response.json(r);
    } catch (e) {
      if (e instanceof BadRequest) return fail(400, "input");
      console.error("talk failed:", (e as Error).name);
      return fail(502, "meena");
    }
  },
  /** Holds minutes for a live call before his phone dials. */
  async call(m) {
    if (limited(`call:${m.family_id}`, 10)) return fail(429, "slow");
    const call = await holdCall();
    return call ? Response.json(call, { headers: NONE }) : fail(429, "no minutes");
  },
  async hangup(_, req) {
    const b = await read(req, z.object({ id: z.uuid() }));
    if (b instanceof Response) return b;
    await endCall(b.id);
  },
  /** Checks one line of a live call. Nothing is stored. */
  async guard(m, req) {
    if (limited(`guard:${m.family_id}`, 200)) return fail(429, "slow");
    const b = await read(req, said);
    if (b instanceof Response) return b;
    return Response.json({ stop: await guard({ ...b, lang: m.lang }) }, { headers: NONE });
  },
};

export async function GET(_: Request, ctx: RouteContext<"/api/[role]/[action]">) {
  const { role, action } = await ctx.params;
  if (action !== "state") return fail(404, "not found");
  const m = await memberFor(role);
  return m ? Response.json(await stateFor(m), { headers: NONE }) : fail(401, "signed out");
}

/** Every action answers with the phone's new state, unless it has something else to say. */
export async function POST(req: Request, ctx: RouteContext<"/api/[role]/[action]">) {
  const { role, action } = await ctx.params;
  const m = await memberFor(role);
  if (!m) return fail(401, "signed out");
  const handlers = m.role === "husband" ? { ...both, ...his } : both;
  if (!Object.hasOwn(handlers, action)) return fail(404, "not found");
  return (await handlers[action](m, req)) ?? Response.json(await stateFor({ ...m, ...(await memberFor(role)) }), { headers: NONE });
}
