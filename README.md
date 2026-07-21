# Vakit — Namaz Takip

Arkadaş grubu için namaz takip uygulaması. Günlük çizelge, kaza hesaplama, seri (streak) ve profil.
Backend'li: **Next.js 14 (App Router) + PostgreSQL + JWT oturum**. Vercel'e deploy edilir.


## PWA / mobil

`public/manifest.json` var; "ana ekrana ekle" ile telefonda tam ekran çalışır.
`icon-192.png` ve `icon-512.png` dosyalarını `public/`'e eklemen yeterli.
Tam PWA (offline) için `next-pwa` veya bir service worker eklenebilir.
