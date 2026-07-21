import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";

export const runtime = "nodejs";

const TYPES = ["sabah", "ogle", "ikindi", "aksam", "yatsi", "vitir"];

export async function GET() {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const rows = await sql`select * from kaza where user_id = ${u.uid} limit 1`;
  return NextResponse.json({ kaza: rows[0] || null });
}

// POST → tam hesap sonucunu kaydeder
// { sabah, ogle, ikindi, aksam, yatsi, vitir, total_start, config }
export async function POST(req) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const b = await req.json();
  const vals = {};
  for (const t of TYPES) vals[t] = Math.max(0, parseInt(b[t]) || 0);
  const totalStart = Math.max(0, parseInt(b.total_start) || 0);
  const config = b.config ? JSON.stringify(b.config) : null;

  await sql`
    insert into kaza (user_id, sabah, ogle, ikindi, aksam, yatsi, vitir, total_start, config, updated_at)
    values (${u.uid}, ${vals.sabah}, ${vals.ogle}, ${vals.ikindi}, ${vals.aksam},
            ${vals.yatsi}, ${vals.vitir}, ${totalStart}, ${config}, now())
    on conflict (user_id) do update set
      sabah = excluded.sabah, ogle = excluded.ogle, ikindi = excluded.ikindi,
      aksam = excluded.aksam, yatsi = excluded.yatsi, vitir = excluded.vitir,
      total_start = excluded.total_start, config = excluded.config, updated_at = now()
  `;
  return NextResponse.json({ ok: true });
}

// PATCH { type: "sabah", delta: -1 } → sayacı değiştir (>=0)
export async function PATCH(req) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const { type, delta } = await req.json();
  if (!TYPES.includes(type) || ![1, -1].includes(delta)) {
    return NextResponse.json({ error: "Geçersiz" }, { status: 400 });
  }
  await sql`
    update kaza set ${sql(type)} = greatest(0, ${sql(type)} + ${delta}), updated_at = now()
    where user_id = ${u.uid}
  `;
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  await sql`delete from kaza where user_id = ${u.uid}`;
  return NextResponse.json({ ok: true });
}
