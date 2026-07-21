"use client";

export const PRAYERS = [
  { key: "sabah", name: "Sabah", desc: "Fecr", icon: "dawn" },
  { key: "ogle", name: "Öğle", desc: "Zuhr", icon: "sun" },
  { key: "ikindi", name: "İkindi", desc: "Asr", icon: "asr" },
  { key: "aksam", name: "Akşam", desc: "Mağrib", icon: "dusk" },
  { key: "yatsi", name: "Yatsı", desc: "İşâ", icon: "moon" },
];

export const KAZA_TYPES = [
  { key: "sabah", name: "Sabah", d: "2 rekât farz" },
  { key: "ogle", name: "Öğle", d: "4 rekât farz" },
  { key: "ikindi", name: "İkindi", d: "4 rekât farz" },
  { key: "aksam", name: "Akşam", d: "3 rekât farz" },
  { key: "yatsi", name: "Yatsı", d: "4 rekât farz" },
  { key: "vitir", name: "Vitir", d: "3 rekât vâcip" },
];

const TR_DAYS = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const TR_MON = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

export const ymd = (d) =>
  d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const todayKey = () => ymd(new Date());
export const prettyDate = (d) =>
  TR_DAYS[d.getDay()] + ", " + d.getDate() + " " + TR_MON[d.getMonth()] + " " + d.getFullYear();
export const initials = (name) => name.split(" ").slice(0, 2).map((x) => x[0]).join("");

export const Icon = ({ name, ...p }) => {
  const paths = {
    dawn: <><path d="M17 18a5 5 0 0 0-10 0" /><path d="M12 2v4M4.9 10.9l1.4 1.4M2 18h2M20 18h2M18.7 12.3l1.4-1.4M22 22H2" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
    asr: <><circle cx="12" cy="12" r="4" /><path d="M12 3v1M20 12h1M12 20v1M3 12h1" /><path d="M4 18h16" opacity=".5" /></>,
    dusk: <><path d="M17 18a5 5 0 0 0-10 0" /><path d="M12 9V3M8 6l4 3 4-3M2 18h20M2 22h20" /></>,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />,
  };
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" {...p}>
      {paths[name]}
    </svg>
  );
};

export const StarFill = (p) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...p}>
    <path d="M12 1l2.4 6.6L21 8l-4.8 4.3L18 21l-6-3.7L6 21l1.8-8.7L3 8l6.6-.4z" opacity=".9" />
  </svg>
);

export const BigStar = ({ color = "#A9832E" }) => (
  <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <g fill="none" stroke={color} strokeWidth="2">
      <path d="M50 6 60 40 94 50 60 60 50 94 40 60 6 50 40 40Z" />
      <path d="M50 18 57 43 82 50 57 57 50 82 43 57 18 50 43 43Z" opacity=".55" />
      <circle cx="50" cy="50" r="7" opacity=".4" />
    </g>
  </svg>
);

// --- hesaplamalar ---
export const dayComplete = (rec) => rec && PRAYERS.every((p) => rec[p.key]);

export function currentStreak(logs) {
  let s = 0;
  const d = new Date();
  if (!dayComplete(logs[ymd(d)])) d.setDate(d.getDate() - 1);
  while (dayComplete(logs[ymd(d)])) {
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export function bestStreak(logs) {
  const keys = Object.keys(logs).filter((k) => dayComplete(logs[k])).sort();
  let best = 0, cur = 0, prev = null;
  for (const k of keys) {
    if (prev) {
      const diff = (new Date(k) - new Date(prev)) / 86400000;
      cur = diff === 1 ? cur + 1 : 1;
    } else cur = 1;
    best = Math.max(best, cur);
    prev = k;
  }
  return best;
}

export function totalCompleted(logs) {
  let n = 0;
  for (const k in logs) for (const p of PRAYERS) if (logs[k][p.key]) n++;
  return n;
}
