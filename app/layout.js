import "./globals.css";

export const metadata = {
  title: "Vakit — Namaz Takip",
  description: "Günlük namaz çizelgesi, kaza hesaplama ve seri takibi",
  manifest: "/manifest.json",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#183C2C",
};

export default function RootLayout({ children }) {
  return (
    <html lang="tr">
      <body>{children}</body>
    </html>
  );
}
