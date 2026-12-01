import { NextRequest, NextResponse } from "next/server";
import { getIronSession } from "iron-session";
import type { SessionData } from "@/lib/session";
import { sessionOptions } from "@/lib/session";
import { colaboradorPode, HOME_COLABORADOR } from "@/lib/acesso-rotas";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Libera: login, registro, uploads, arquivos estáticos e imagens públicas
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/registro") ||
    pathname.startsWith("/uploads") ||
    pathname.startsWith("/api/upload-logo") ||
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

    if (!session.isLoggedIn || !session.empresaId) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Colaboradores não acessam o financeiro
    if (!session.isEmpresaAdmin && !session.isAdmin && !colaboradorPode(pathname)) {
      if (pathname.startsWith("/api/")) return new NextResponse("Acesso negado", { status: 403 });
      return NextResponse.redirect(new URL(HOME_COLABORADOR, request.url));
    }
  } catch {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon\\.ico).*)"],
};
