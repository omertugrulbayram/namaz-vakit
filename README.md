# Vakit — Namaz Takip

Arkadaş grubu için namaz takip uygulaması. Günlük çizelge, kaza hesaplama, seri (streak) ve profil.
Backend'li: **Next.js 14 (App Router) + PostgreSQL + JWT oturum**. Vercel'e deploy edilir.

## Mimari

- **Next.js App Router** — sayfalar + `/api` route handler'ları (serverless).
- **PostgreSQL** (Neon / Supabase / Vercel Postgres) — `postgres.js` sürücüsüyle, sade SQL.
- **Auth** — bcrypt ile hash'lenmiş şifreler, `jose` ile imzalı JWT, `httpOnly + Secure + SameSite=Lax` çerezde. `middleware.js` korumalı rotaları kapatır.
- Şifreler DB'de tutulur, kodda değil.

```
app/
  login/            giriş ekranı (client)
  uygulama/         ana uygulama (server + AppClient)
  api/
    auth/login      POST → oturum çerezi
    auth/logout     POST
    gun             GET tüm kayıtlar · POST vakit işaretle
    kaza            GET · POST hesap · PATCH sayaç · DELETE sıfırla
lib/                db, session (jose), password (bcrypt)
db/schema.sql       tablolar
scripts/seed.mjs    tablo + 4 kullanıcı
middleware.js       rota koruması
```

## Kurulum

**1. Veritabanı aç.** Neon (önerilen, ücretsiz), Supabase veya Vercel Postgres. **Pooled** connection string'i al.

**2. `.env` oluştur** (`.env.example`'dan kopyala):

```bash
DATABASE_URL="postgres://...pooler...?sslmode=require"
AUTH_SECRET="$(openssl rand -base64 32)"
```

**3. Bağımlılıklar + tohumlama:**

```bash
npm install
npm run seed        # tabloları kurar, 4 arkadaşı geçici şifrelerle ekler
npm run dev         # http://localhost:3000
```

Geçici giriş bilgileri `scripts/seed.mjs` içinde. Prod'a almadan önce oradan değiştir, tekrar `npm run seed` çalıştır.

## Vercel'e deploy

1. Projeyi GitHub'a push et.
2. Vercel → **Add New Project** → repo'yu seç.
3. **Environment Variables**: `DATABASE_URL` ve `AUTH_SECRET` ekle.
4. Deploy.
5. Tabloları kurmak için bir kez lokalden prod DB'ye tohumla: `.env`'e prod `DATABASE_URL`'i koyup `npm run seed`.

> Not: Supabase transaction pooler kullanıyorsan `lib/db.js` zaten `prepare:false` ile uyumlu.

## Güvenlik notları

- Şifreler bcrypt (cost 10) ile hash'li; düz metin tutulmaz.
- Oturum JWT `httpOnly` çerezde — XSS ile okunamaz. `Secure` sadece HTTPS.
- Tüm `/api/gun` ve `/api/kaza` uçları oturum + kullanıcı-bazlı filtrelidir (bir kullanıcı başkasının verisine erişemez).
- CSRF için `SameSite=Lax` yeterli seviyede koruma sağlar; kritikleştirirsen ayrı CSRF token ekleyebilirsin.

## PWA / mobil

`public/manifest.json` var; "ana ekrana ekle" ile telefonda tam ekran çalışır.
`icon-192.png` ve `icon-512.png` dosyalarını `public/`'e eklemen yeterli.
Tam PWA (offline) için `next-pwa` veya bir service worker eklenebilir.
