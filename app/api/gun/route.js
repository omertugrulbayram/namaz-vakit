import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";

export const runtime = "nodejs";

const PRAYERS = ["sabah", "ogle", "ikindi", "aksam", "yatsi"];

// GET → kullanıcının tüm günlük kayıtları { "2026-07-21": {sabah:true,...}, ... }
export async function GET() {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const rows = await sql`
    select to_char(day, 'YYYY-MM-DD') as day, sabah, ogle, ikindi, aksam, yatsi
    from prayer_logs where user_id = ${u.uid}
  `;
  const logs = {};
  for (const r of rows) {
    logs[r.day] = { sabah: r.sabah, ogle: r.ogle, ikindi: r.ikindi, aksam: r.aksam, yatsi: r.yatsi };
  }
  return NextResponse.json({ logs });
}

// POST { day: "YYYY-MM-DD", prayer: "sabah", value: true }
export async function POST(req) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const { day, prayer, value } = await req.json();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "") || !PRAYERS.includes(prayer)) {
    return NextResponse.json({ error: "Geçersiz veri" }, { status: 400 });
  }
  const val = Boolean(value);

  await sql`
    insert into prayer_logs (user_id, day) values (${u.uid}, ${day})
    on conflict (user_id, day) do nothing
  `;
  await sql`
    update prayer_logs set ${sql({ [prayer]: val })}
    where user_id = ${u.uid} and day = ${day}
  `;

  return NextResponse.json({ ok: true });
}
