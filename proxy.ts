import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { sessionTokenExists } from "@/lib/session";

// Pemeriksaan awal rute. BUKAN satu-satunya kontrol: setiap page/action
// tetap harus memvalidasi session dan ownership.
export async function proxy(request: NextRequest) {
  const token = request.cookies.get("session")?.value;
  const authenticated = token ? await sessionTokenExists(token) : false;

  if (!authenticated) {
    const url = new URL("/login", request.url);
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*"],
};
