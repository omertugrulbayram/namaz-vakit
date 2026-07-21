import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getCurrentUser } from "@/lib/current-user";

export const runtime = "nodejs";

// GET /api/grup?days=14 → tüm kullanıcılar + son N günün kayıtları (grup çizelgesi için)
export async function GET(req) {
  const u = await getCurrentUser();
  if (!u) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const url = new URL(req.url);
  const days = Math.min(31, Math.max(1, parseInt(url.searchParams.get("days")) || 14));

  const users = await sql`select id, username, name from users order by id`;
  const rows = await sql`
    select user_id, to_char(day, 'YYYY-MM-DD') as day,
           sabah, ogle, ikindi, aksam, yatsi
    from prayer_logs
    where day >= current_date - ${days}::int
  `;

  const map = {};
  for (const r of rows) {
    (map[r.user_id] = map[r.user_id] || {})[r.day] = {
      sabah: r.sabah, ogle: r.ogle, ikindi: r.ikindi, aksam: r.aksam, yatsi: r.yatsi,
    };
  }

  const result = users.map((us) => ({
    username: us.username,
    name: us.name,
    me: us.id === u.uid,
    days: map[us.id] || {},
  }));

  return NextResponse.json({ users: result });
}
