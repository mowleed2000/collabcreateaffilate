import { NextResponse, type NextRequest } from "next/server";
import { openSession } from "./lib/session-token";

export async function middleware(request: NextRequest) {
  const secret = process.env.SESSION_SECRET;
  const token = request.cookies.get("cf_session")?.value;
  const session = secret ? await openSession(token, secret, Math.floor(Date.now() / 1000)) : null;
  const path = request.nextUrl.pathname;

  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", path);
    return NextResponse.redirect(url);
  }

  if (path.startsWith("/admin") && session.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }
  if (path.startsWith("/dashboard") && session.role !== "AFFILIATE") {
    return NextResponse.redirect(new URL("/admin", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/admin", "/admin/:path*"],
};
