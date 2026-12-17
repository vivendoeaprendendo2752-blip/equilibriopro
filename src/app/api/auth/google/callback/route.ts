import { NextResponse } from "next/server";
import { check, db } from "@/lib/db";
import { createSession, findUserByEmail, USER_COLUMNS, type UserRow } from "@/lib/auth";
import { appUrl, googleEnabled } from "@/lib/env";
import { googleProfileFromCode } from "@/lib/google";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const base = appUrl(req);
  const fail = (code: string) => {
    const res = NextResponse.redirect(`${base}/entrar?erro=${code}`);
    res.cookies.set("eq_oauth_state", "", { path: "/api/auth/google", maxAge: 0 });
    return res;
  };

  if (!googleEnabled()) return fail("google-desativado");
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookieState = req.headers
    .get("cookie")
    ?.split(/;\s*/)
    .find((c) => c.startsWith("eq_oauth_state="))
    ?.slice("eq_oauth_state=".length);
  if (!code || !state || !cookieState || state !== cookieState) return fail("google");

  try {
    const profile = await googleProfileFromCode(req, code);
    const client = db();

    let user: UserRow | null =
      ((check(await client.from("users").select(USER_COLUMNS).eq("google_sub", profile.sub).limit(1)) as UserRow[] | null) ?? [])[0] ??
      null;

    if (!user) {
      const byEmail = await findUserByEmail(profile.email);
      if (byEmail) {
        // Só vincula a uma conta existente se o Google confirmou o e-mail.
        if (!profile.emailVerified) return fail("google-email");
        check(await client.from("users").update({ google_sub: profile.sub }).eq("id", byEmail.id));
        user = byEmail;
      } else {
        const created = check(
          await client
            .from("users")
            .insert({
              email: profile.email,
              name: profile.name,
              google_sub: profile.sub,
              accepted_terms_at: new Date().toISOString(),
            })
            .select(USER_COLUMNS)
            .single(),
        ) as UserRow;
        user = created;
      }
    }

    await createSession(user.id);
    const res = NextResponse.redirect(`${base}/app`);
    res.cookies.set("eq_oauth_state", "", { path: "/api/auth/google", maxAge: 0 });
    return res;
  } catch (err) {
    console.error("[google]", err);
    return fail("google");
  }
}
