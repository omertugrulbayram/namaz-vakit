"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { BigStar, initials } from "@/app/lib-ui";

// Sadece giriş ekranındaki hızlı seçim için kozmetik liste (kimlik doğrulama backend'de).
const FRIENDS = [
  { u: "emirhan", name: "Emirhan Ergin" },
  { u: "salih", name: "Salih Uyar" },
  { u: "berk", name: "Berk Akbaş" },
  { u: "omer", name: "Ömer Tuğrul Bayram" },
];

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [picked, setPicked] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setErr("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErr(data.error || "Giriş başarısız");
        setBusy(false);
        return;
      }
      router.replace("/uygulama");
      router.refresh();
    } catch {
      setErr("Bağlantı hatası");
      setBusy(false);
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="ornament"><BigStar color="#A9832E" /></div>
        <div className="brand">
          <div className="name serif">Vakit</div>
          <div className="sub">Namaz takip · günlük çizelge, kaza & seri</div>
        </div>
        <div className="rule" />
        <div className="pickers">
          {FRIENDS.map((f) => (
            <button
              key={f.u}
              className={"picker" + (picked === f.u ? " active" : "")}
              onClick={() => { setPicked(f.u); setUsername(f.u); }}
            >
              <div className="avatar">{initials(f.name)}</div>
              <div className="pn">{f.name.split(" ")[0]}</div>
            </button>
          ))}
        </div>
        <div className="field">
          <label>Kullanıcı adı</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)}
            autoComplete="username" placeholder="kullanıcı adı" />
        </div>
        <div className="field">
          <label>Şifre</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            autoComplete="current-password" placeholder="••••••••" />
        </div>
        <button className="btn-primary" onClick={submit} disabled={busy}>
          {busy ? "Giriş yapılıyor…" : "Giriş yap"}
        </button>
        <div className="err">{err}</div>
      </div>
    </div>
  );
}
