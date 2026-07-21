"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  PRAYERS, KAZA_TYPES, Icon, StarFill, ymd, todayKey, prettyDate, initials,
  dayComplete, currentStreak, bestStreak, totalCompleted,
} from "@/app/lib-ui";

export default function AppClient({ user }) {
  const router = useRouter();
  const [tab, setTab] = useState("bugun");
  const [logs, setLogs] = useState({});
  const [kaza, setKaza] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const [g, k] = await Promise.all([
      fetch("/api/gun").then((r) => r.json()),
      fetch("/api/kaza").then((r) => r.json()),
    ]);
    setLogs(g.logs || {});
    setKaza(k.kaza || null);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function flash(msg) {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  }

  async function togglePrayer(prayerKey) {
    const tk = todayKey();
    const rec = { ...(logs[tk] || {}) };
    const next = !rec[prayerKey];
    rec[prayerKey] = next;
    const newLogs = { ...logs, [tk]: rec };
    setLogs(newLogs); // optimistik
    fetch("/api/gun", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ day: tk, prayer: prayerKey, value: next }),
    });
    if (dayComplete(rec)) flash("Bugün tamamlandı 🌙 Seri: " + currentStreak(newLogs) + " gün");
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  }

  const init = initials(user.name);

  return (
    <>
      <div className="shell">
        <div className="topbar">
          <div className="tb-brand">
            <span className="star"><StarFill /></span>
            <span className="t serif">Vakit</span>
          </div>
          <div className="tb-right">
            <div className="tb-user">
              <div className="avatar">{init}</div>
              <span className="nm">{user.name.split(" ")[0]}</span>
            </div>
            <button className="logout" onClick={logout}>Çıkış</button>
          </div>
        </div>

        <div className="page" key={tab}>
          {loading ? (
            <div style={{ textAlign: "center", color: "var(--muted)", padding: "60px 0" }}>Yükleniyor…</div>
          ) : tab === "bugun" ? (
            <Bugun logs={logs} onToggle={togglePrayer} />
          ) : tab === "grup" ? (
            <Grup />
          ) : tab === "seri" ? (
            <Seri logs={logs} />
          ) : tab === "kaza" ? (
            <Kaza kaza={kaza} setKaza={setKaza} flash={flash} reload={load} />
          ) : (
            <Profil user={user} logs={logs} kaza={kaza} />
          )}
        </div>
      </div>

      <nav className="nav">
        <NavBtn id="bugun" tab={tab} setTab={setTab} label="Bugün" path="M4 6h16M4 12h16M4 18h10" />
        <NavBtn id="grup" tab={tab} setTab={setTab} label="Grup" path="M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3 3-5 6-5s6 2 6 5M17 14c2 0 4 1.5 4 4.5M16 5.5a2.8 2.8 0 0 1 0 5.5" />
        <NavBtn id="seri" tab={tab} setTab={setTab} label="Seri" path="M12 3c1 4-2 5-2 8a4 4 0 0 0 8 0c0-2-1-3-1-3 3 2 3 8-1 10a6 6 0 0 1-8-9c1-3 4-3 4-6z" />
        <NavBtn id="kaza" tab={tab} setTab={setTab} label="Kaza" path="M4 4h16v16H4zM9 9h6M9 13h6M9 17h3" />
        <NavBtn id="profil" tab={tab} setTab={setTab} label="Profil" path="M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c0-4 4-6 8-6s8 2 8 6" />
      </nav>

      <div className={"toast" + (toast ? " show" : "")}>{toast}</div>
    </>
  );
}

function NavBtn({ id, tab, setTab, label, path }) {
  return (
    <button className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
      <svg viewBox="0 0 24 24"><path d={path} /></svg>
      <span>{label}</span>
    </button>
  );
}

/* ---------- BUGÜN ---------- */
function Bugun({ logs, onToggle }) {
  const tk = todayKey();
  const rec = logs[tk] || {};
  const done = PRAYERS.filter((p) => rec[p.key]).length;
  const R = 42, C = 2 * Math.PI * R;
  const off = C * (1 - done / PRAYERS.length);
  return (
    <>
      <div className="page-head">
        <div className="eyebrow">Günlük Çizelge</div>
        <h2>Bugünün Namazları</h2>
        <div className="date">{prettyDate(new Date())}</div>
      </div>
      <div className="card">
        <div className="ring-wrap">
          <div className="ring">
            <svg width="96" height="96">
              <circle className="rc" cx="48" cy="48" r={R} fill="none" strokeWidth="8" />
              <circle className="rp" cx="48" cy="48" r={R} fill="none" strokeWidth="8"
                strokeDasharray={C} strokeDashoffset={off} />
            </svg>
            <div className="center"><b>{done}/5</b><span>kılındı</span></div>
          </div>
          <div className="ring-copy">
            <h3>{done === 5 ? "Bugün tamamlandı, mâşâallah 🌙" : done === 0 ? "Haydi başlayalım" : "Devam et, az kaldı"}</h3>
            <p>{done === 5 ? "Serine bir gün daha eklendi." : "Kıldıkça işaretle, serini büyüt."}</p>
          </div>
        </div>
        <div className="prayers">
          {PRAYERS.map((p) => (
            <div key={p.key} className={"prow" + (rec[p.key] ? " done" : "")} onClick={() => onToggle(p.key)}>
              <div className="pdot"><Icon name={p.icon} /></div>
              <div className="pinfo"><div className="pn">{p.name}</div><div className="pd">{p.desc}</div></div>
              <div className="check">
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l6 6L20 6" /></svg>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat gold"><div className="big">{currentStreak(logs)}<span className="u"> gün</span></div><div className="lb">Güncel seri</div></div>
        <div className="stat"><div className="big">{done * 20}<span className="u">%</span></div><div className="lb">Bugünün oranı</div></div>
      </div>
    </>
  );
}

/* ---------- SERİ ---------- */
function Seri({ logs }) {
  const cur = currentStreak(logs), best = bestStreak(logs), total = totalCompleted(logs);
  const cells = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const start = new Date(today); start.setDate(start.getDate() - 34);
  for (let i = 0; i < 35; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i);
    const rec = logs[ymd(d)] || {};
    const c = PRAYERS.filter((p) => rec[p.key]).length;
    let cls = "hc";
    if (c === 5) cls += " full"; else if (c >= 3) cls += " p2"; else if (c >= 1) cls += " p1";
    if (ymd(d) === ymd(today)) cls += " today";
    cells.push(<div key={i} className={cls} title={prettyDate(d) + " — " + c + "/5"} />);
  }
  return (
    <>
      <div className="page-head"><div className="eyebrow">İstikrar</div><h2>Namaz Serin</h2></div>
      <div className="flame">
        <div className="n serif">{cur}</div>
        <div className="txt"><div className="a">günlük seri</div><div className="b">Beş vaktin tamamını kıldığın ardışık günler</div></div>
        <div className="ic">🔥</div>
      </div>
      <div className="stat-grid" style={{ marginBottom: 16 }}>
        <div className="stat"><div className="big">{best}<span className="u"> gün</span></div><div className="lb">En uzun seri</div></div>
        <div className="stat gold"><div className="big">{total}</div><div className="lb">Toplam kılınan vakit</div></div>
      </div>
      <div className="card">
        <div className="card-title">Son 5 hafta</div>
        <div className="wk-labels"><span>Pt</span><span>Sa</span><span>Ça</span><span>Pe</span><span>Cu</span><span>Ct</span><span>Pz</span></div>
        <div className="heat">{cells}</div>
        <div className="heat-legend">az
          <span className="sq" style={{ background: "var(--green-soft)" }} />
          <span className="sq" style={{ background: "#BFDFC9" }} />
          <span className="sq" style={{ background: "#7FBF97" }} />
          <span className="sq" style={{ background: "var(--green-2)" }} />çok
        </div>
      </div>
    </>
  );
}

/* ---------- KAZA ---------- */
function Kaza({ kaza, setKaza, flash, reload }) {
  const [form, setForm] = useState({ birth: "", start: "", age: 12, ex: 0, vitir: true });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });

  async function calc() {
    if (!form.birth || !form.start) { flash("Lütfen iki tarihi de gir"); return; }
    const bd = new Date(form.birth);
    const resp = new Date(bd); resp.setFullYear(bd.getFullYear() + (parseInt(form.age) || 12));
    const sd = new Date(form.start);
    const days = Math.floor((sd - resp) / 86400000) - (parseInt(form.ex) || 0);
    if (days <= 0) { flash("Bu tarihlerde kaza borcu çıkmıyor"); return; }
    const rem = { sabah: days, ogle: days, ikindi: days, aksam: days, yatsi: days, vitir: form.vitir ? days : 0 };
    const total_start = Object.values(rem).reduce((a, b) => a + b, 0);
    await fetch("/api/kaza", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...rem, total_start, config: form }),
    });
    await reload();
    flash("Hesaplandı: " + days.toLocaleString("tr-TR") + " gün");
  }

  async function adjust(type, delta) {
    setKaza((k) => k ? { ...k, [type]: Math.max(0, (k[type] || 0) + delta) } : k); // optimistik
    await fetch("/api/kaza", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type, delta }),
    });
  }

  async function reset() {
    await fetch("/api/kaza", { method: "DELETE" });
    setKaza(null);
  }

  if (!kaza) {
    return (
      <>
        <div className="page-head"><div className="eyebrow">Hesaplama</div><h2>Kaza Namazı</h2>
          <div className="date">Kaç vakit kaza borcun olduğunu hesapla</div></div>
        <div className="card">
          <div className="card-title">Bilgileri gir</div>
          <div className="calc-grid">
            <div className="field"><label>Doğum tarihin</label><input type="date" value={form.birth} onChange={set("birth")} /></div>
            <div className="field"><label>Ergenliğe girdiğin yaş</label><input type="number" value={form.age} onChange={set("age")} min="9" max="18" /></div>
            <div className="field full"><label>Düzenli namaza başladığın tarih</label><input type="date" value={form.start} onChange={set("start")} /></div>
            <div className="field full"><label>Hariç tutulacak gün (adet, lohusa, hastalık vb.) — yoksa 0</label><input type="number" value={form.ex} onChange={set("ex")} min="0" /></div>
          </div>
          <label className="chk" style={{ marginTop: 14 }}>
            <input type="checkbox" checked={form.vitir} onChange={set("vitir")} /> Vitir vâcibini dahil et (Hanefî)
          </label>
          <button className="btn-primary" onClick={calc} style={{ marginTop: 14 }}>Hesapla</button>
          <div className="info-line">Kaza borcu, <b>ergenlik yaşından</b> düzenli namaza başladığın tarihe kadar geçen günler üzerinden hesaplanır. Hâlâ başlamadıysan bugünü seçebilirsin. Bu bir tahmindir; kesin dinî hüküm için bir âlime danışman iyi olur.</div>
        </div>
      </>
    );
  }

  const total = KAZA_TYPES.reduce((s, t) => s + (kaza[t.key] || 0), 0);
  const totalStart = kaza.total_start || total;
  const done = Math.max(0, totalStart - total);
  return (
    <>
      <div className="page-head"><div className="eyebrow">Takip</div><h2>Kaza Namazı</h2></div>
      <div className="kaza-total">
        <b>{total.toLocaleString("tr-TR")}</b>
        <span>kalan vakit · şimdiye kadar {done.toLocaleString("tr-TR")} kaza kılındı</span>
      </div>
      <div className="card">
        <div className="card-title">Vakitlere göre kalan</div>
        <div className="kaza-list">
          {KAZA_TYPES.map((t) => {
            const v = kaza[t.key] || 0;
            return (
              <div key={t.key} className="krow">
                <div className="kn">{t.name}<small>{t.d}</small></div>
                <div className="counter">
                  <button onClick={() => adjust(t.key, -1)} disabled={v <= 0} style={v <= 0 ? { opacity: .4 } : undefined}>−</button>
                  <span className={"cval" + (v <= 0 ? " zero" : "")}>{v.toLocaleString("tr-TR")}</span>
                  <button onClick={() => adjust(t.key, 1)}>+</button>
                </div>
              </div>
            );
          })}
        </div>
        <div className="info-line">Bir vakti kaza kıldıkça <b>−</b> ile azalt. Yanlışlıkla düştüyse <b>+</b> ile geri ekle.</div>
      </div>
      <button className="btn-ghost" onClick={reset}>Baştan hesapla</button>
    </>
  );
}

/* ---------- GRUP (canlı çizelge) ---------- */
function Grup() {
  const [users, setUsers] = useState(null);
  const [range, setRange] = useState(14);
  const [updatedAt, setUpdatedAt] = useState(null);

  const fetchGroup = useCallback(async (d) => {
    const res = await fetch("/api/grup?days=" + d).then((r) => r.json());
    setUsers(res.users || []);
    setUpdatedAt(new Date());
  }, []);

  useEffect(() => {
    fetchGroup(range);
    const t = setInterval(() => fetchGroup(range), 25000); // canlı
    return () => clearInterval(t);
  }, [range, fetchGroup]);

  if (!users) {
    return (
      <>
        <div className="page-head"><div className="eyebrow">Takip</div><h2>Grup Çizelgesi</h2></div>
        <div style={{ textAlign: "center", color: "var(--muted)", padding: "40px 0" }}>Yükleniyor…</div>
      </>
    );
  }

  const tk = todayKey();
  const timeStr = updatedAt
    ? updatedAt.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    : "";

  // son N gün (eskiden yeniye)
  const days = [];
  const today = new Date(); today.setHours(0, 0, 0, 0);
  for (let i = range - 1; i >= 0; i--) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    days.push(d);
  }

  return (
    <>
      <div className="page-head">
        <div className="eyebrow">Takip</div>
        <h2>Grup Çizelgesi <span className="live"><span className="live-dot" />canlı</span></h2>
        <div className="date">Son güncelleme {timeStr}</div>
      </div>

      {/* Bugün — vakit vakit */}
      <div className="card">
        <div className="card-title">Bugün · vakit vakit</div>
        <div className="gscroll">
          <table className="gt">
            <thead>
              <tr>
                <th className="gname">Kişi</th>
                {PRAYERS.map((p) => <th key={p.key}>{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => {
                const rec = u.days[tk] || {};
                return (
                  <tr key={u.username}>
                    <td className="gname">
                      <div className="person">
                        <div className="avatar">{initials(u.name)}</div>
                        <span>{u.name.split(" ")[0]}{u.me && <b className="me">sen</b>}</span>
                      </div>
                    </td>
                    {PRAYERS.map((p) => (
                      <td key={p.key}>
                        <div className={"cell " + (rec[p.key] ? "on" : "off")}>
                          {rec[p.key]
                            ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12l6 6L20 6" /></svg>
                            : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>}
                        </div>
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Son N gün — gün gün */}
      <div className="card">
        <div className="grp-head">
          <div className="card-title" style={{ marginBottom: 0 }}>Gün gün</div>
          <div className="seg">
            {[7, 14, 30].map((n) => (
              <button key={n} className={range === n ? "active" : ""} onClick={() => setRange(n)}>{n}g</button>
            ))}
          </div>
        </div>
        <div className="gscroll">
          <table className="gm">
            <thead>
              <tr>
                <th className="gname"></th>
                {days.map((d, i) => (
                  <th key={i} className="dhead">{d.getDate()}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.username}>
                  <td className="gname">
                    <div className="person sm">
                      <div className="avatar">{initials(u.name)}</div>
                      <span>{u.name.split(" ")[0]}</span>
                    </div>
                  </td>
                  {days.map((d, i) => {
                    const rec = u.days[ymd(d)] || {};
                    const c = PRAYERS.filter((p) => rec[p.key]).length;
                    const cls = c === 5 ? "full" : c >= 1 ? "part" : "none";
                    return <td key={i}><div className={"dcell " + cls} title={ymd(d) + " · " + c + "/5"} /></td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="glegend">
          <span><i className="sw full" /> Tamamı (5/5)</span>
          <span><i className="sw part" /> Kısmen</span>
          <span><i className="sw none" /> Kılınmadı</span>
        </div>
      </div>
    </>
  );
}

/* ---------- PROFİL ---------- */
function Profil({ user, logs, kaza }) {
  const cur = currentStreak(logs), best = bestStreak(logs), total = totalCompleted(logs);
  const kazaTotal = kaza ? KAZA_TYPES.reduce((s, t) => s + (kaza[t.key] || 0), 0) : null;
  const daysTracked = Object.keys(logs).length;
  return (
    <>
      <div className="page-head"><div className="eyebrow">Hesap</div><h2>Profil</h2></div>
      <div className="card">
        <div className="prof-head">
          <div className="avatar">{initials(user.name)}</div>
          <div className="pname serif">{user.name}</div>
          <div className="puser">@{user.username}</div>
          <div className="badge"><StarFill style={{ width: 13, height: 13 }} /> Vakit üyesi</div>
        </div>
      </div>
      <div className="stat-grid">
        <div className="stat gold"><div className="big">{cur}<span className="u"> g</span></div><div className="lb">Güncel seri</div></div>
        <div className="stat"><div className="big">{best}<span className="u"> g</span></div><div className="lb">En uzun seri</div></div>
        <div className="stat"><div className="big">{total}</div><div className="lb">Kılınan vakit</div></div>
        <div className="stat"><div className="big">{daysTracked}</div><div className="lb">Takip edilen gün</div></div>
      </div>
      {kazaTotal !== null && (
        <div className="card">
          <div className="card-title">Kaza durumu</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span style={{ fontSize: 15 }}>Kalan kaza namazı</span>
            <span className="serif" style={{ fontSize: 26, color: "var(--green)" }}>{kazaTotal.toLocaleString("tr-TR")}</span>
          </div>
        </div>
      )}
      <div className="card" style={{ textAlign: "center", color: "var(--muted)", fontSize: 13 }}>
        Her hesabın verileri kendine özeldir ve tüm cihazlarında senkron kalır.
      </div>
    </>
  );
}
