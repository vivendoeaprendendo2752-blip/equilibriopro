import { NextResponse } from "next/server";
import { appUrl, googleEnabled } from "@/lib/env";
import { randomToken } from "@/lib/crypto";
import { googleAuthUrl } from "@/lib/google";
import { clientIp, errorResponse } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    if (!googleEnabled()) return NextResponse.redirect(`${appUrl(req)}/entrar?erro=google-desativado`);
    rateLimit(`google:${clientIp(req)}`, 20, 15 * 60 * 1000);
    const state = randomToken(24);
    const res = NextResponse.redirect(googleAuthUrl(req, state));
    res.cookies.set("eq_oauth_state", state, {
      httpOnly: true,
      secure: appUrl(req).startsWith("https://"),
      sameSite: "lax",
      path: "/api/auth/google",
      maxAge: 600,
    });
    return res;
  } catch (err) {
    return errorResponse(err);
  }
}
