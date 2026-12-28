import "server-only";
import { sql } from "./db";

/** Minutes of live calls a day for everyone together. After that he talks to our own Meena. */
const DAILY = 5;

/** Holds every minute left today, so two calls can never share them. Returns null when none are left. */
export const holdCall = () => sql.begin(async (tx) => {
  await tx`select pg_advisory_xact_lock(hashtext('calls'))`;
  const [{ used }] = await tx<{ used: number }[]>`select coalesce(sum(minutes), 0)::int as used from calls
    where (started_at at time zone 'Asia/Kolkata')::date = (now() at time zone 'Asia/Kolkata')::date`;
  if (used >= DAILY) return null;
  const [call] = await tx<{ id: string; minutes: number }[]>`insert into calls (minutes) values (${DAILY - used}) returning id, minutes`;
  return call;
});

/** True once for each held call: one hold gives one address. */
export const dialCall = async (id: string) =>
  (await sql`update calls set dialed = true where id = ${id} and not dialed and not ended returning id`).length > 0;

/** Gives back the minutes he did not use. Sarvam bills whole minutes. A call that never dialed is free. */
export const endCall = (id: string) => sql`update calls set ended = true, minutes = case when dialed
    then least(minutes, ceil(greatest(extract(epoch from now() - started_at), 1) / 60)::int) else 0 end
  where id = ${id} and not ended`;
