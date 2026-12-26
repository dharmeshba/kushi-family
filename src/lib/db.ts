import "server-only";
import postgres from "postgres";

const g = globalThis as { sql?: postgres.Sql };
export const sql = (g.sql ??= postgres(
  process.env.DATABASE_URL ?? "postgres://postgres:postgres@127.0.0.1:56422/postgres",
  { max: 8, prepare: false },
));
