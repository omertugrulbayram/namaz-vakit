// Kullanım: node --env-file=.env scripts/seed.mjs
// Tabloları oluşturur ve 4 arkadaşı geçici şifrelerle ekler.
// Şifreleri buradan değiştir; tekrar çalıştırınca güncellenir.

import postgres from "postgres";
import bcrypt from "bcryptjs";
import { readFileSync } from "node:fs";

const USERS = [
  { username: "emirhan", name: "Emirhan Ergin",      pass: "emirhan2024" },
  { username: "salih",   name: "Salih Uyar",         pass: "salih2024"   },
  { username: "berk",    name: "Berk Akbaş",         pass: "berk2024"    },
  { username: "omer",    name: "Ömer Tuğrul Bayram", pass: "omer2024"    },
];

const sql = postgres(process.env.DATABASE_URL, { max: 1, prepare: false, ssl: "require" });

async function main() {
  const schema = readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8");
  await sql.unsafe(schema);
  console.log("✓ Tablolar hazır");

  for (const u of USERS) {
    const hash = await bcrypt.hash(u.pass, 10);
    await sql`
      insert into users (username, name, password_hash)
      values (${u.username}, ${u.name}, ${hash})
      on conflict (username)
      do update set name = excluded.name, password_hash = excluded.password_hash
    `;
    console.log(`✓ ${u.name.padEnd(20)} → ${u.username} / ${u.pass}`);
  }

  console.log("\nTamamlandı. Şifreleri prod'a almadan önce bu dosyadan değiştirmeyi unutma.");
  await sql.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
