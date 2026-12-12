import { NextResponse } from "next/server";
import { ATTR_COOKIE } from "@/lib/constants";
import { attributionCookieOptions, trackReferral } from "@/lib/tracking";

export async function GET(request: Request, context: { params: Promise<{ code: string }> }) {
  const { code } = await context.params;
  const result = await trackReferral(request, code);
  const url = new URL(request.url);
  if (!result.ok) return NextResponse.redirect(new URL("/link-unavailable", url));

  const response = NextResponse.redirect(new URL("/join", url));
  response.cookies.set(ATTR_COOKIE, result.token, attributionCookieOptions(result.maxAge));
  return response;
}
