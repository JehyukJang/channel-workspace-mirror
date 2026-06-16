import { NextResponse, type NextRequest } from "next/server";
import { canonicalUrlFor, PERMANENT_DOMAIN_REDIRECT_STATUS } from "@/lib/canonical-domain";

export function proxy(request: NextRequest) {
  const canonicalUrl = canonicalUrlFor(request.url);
  if (!canonicalUrl) {
    return NextResponse.next();
  }
  return NextResponse.redirect(canonicalUrl, PERMANENT_DOMAIN_REDIRECT_STATUS);
}

export const config = {
  matcher: "/:path*",
};
