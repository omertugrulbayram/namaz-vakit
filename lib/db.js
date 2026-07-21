import postgres from "postgres";

// Serverless ortamda bağlantıyı tekrar tekrar açmamak için global singleton.
// prepare:false → Supabase/Neon transaction pooler ile uyumluluk için.
const g = globalThis;

export const sql =
  g.__vakitSql ??
  postgres(process.env.DATABASE_URL, {
    max: 1,
    prepare: false,
    ssl: "require",
    idle_timeout: 20,
  });

if (process.env.NODE_ENV !== "production") g.__vakitSql = sql;
