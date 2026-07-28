import { getIronSession } from "iron-session";
import { cookies } from "next/headers";

export interface SessionData {
  userId?: number;
  nome?: string;
  isLoggedIn: boolean;
}

export const sessionOptions = {
  password: process.env.SESSION_SECRET ?? "pive-gestao-segredo-local-minimo-32-chars!!",
  cookieName: "pive_session",
  cookieOptions: {
    secure:   false,
    httpOnly: true,
    maxAge:   60 * 60 * 24 * 30, // 30 dias
  },
};

export async function getSession() {
  return getIronSession<SessionData>(await cookies(), sessionOptions);
}
