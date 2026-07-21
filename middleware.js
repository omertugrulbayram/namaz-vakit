import { NextResponse } from "next/server";
import { COOKIE, verifySession } from "@/lib/session";

export async function middleware(req) {
  const token = req.cookies.get(COOKIE)?.value;
  const session = await verifySession(token);
  const { pathname } = req.nextUrl;

  const isApp = pathname.startsWith("/uygulama");
  const isProtectedApi =
    pathname.startsWith("/api/gun") ||
    pathname.startsWith("/api/kaza") ||
    pathname.startsWith("/api/grup");

  if ((isApp || isProtectedApi) && !session) {
    if (isProtectedApi) {
      return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
    }
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Girişliyse login sayfasına gitmesin
  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/uygulama", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/uygulama/:path*", "/login", "/api/gun/:path*", "/api/kaza/:path*", "/api/grup/:path*"],
};
