import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import type { SessionData } from "@/lib/session";
import { sessionOptions } from "@/lib/session";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Libera: login, arquivos estáticos, imagens públicas e API de PDF (verificada separadamente)
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/_next") ||
    pathname.match(/\.(jpg|png|svg|ico|webp)$/)
  ) {
    return NextResponse.next();
  }

  const response = NextResponse.next();

  try {
    const session = await getIronSession<SessionData>(
      request as unknown as Request,
      response as unknown as Response,
      sessionOptions,
    );

    if (!session.isLoggedIn) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
