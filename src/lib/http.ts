import "server-only";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { appUrl } from "./env";
import { ConfigError } from "./db";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public extra?: Record<string, unknown>,
  ) {
    super(message);
  }
}

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Bloqueia POST/PUT/PATCH/DELETE vindos de outro site (proteção contra CSRF). */
export function assertSameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const allowed = new Set([new URL(appUrl(req)).origin, new URL(req.url).origin]);
  if (!origin || !allowed.has(origin)) {
    throw new HttpError(403, "Requisição bloqueada: origem não permitida.");
  }
}

export function clientIp(req: Request) {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "local"
  );
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new HttpError(400, "Dados inválidos.");
  }
}

/** Envolve uma rota da API com checagem de origem e tratamento de erros padronizado. */
export function handler<A extends unknown[]>(fn: (req: Request, ...args: A) => Promise<Response>) {
  return async (req: Request, ...args: A): Promise<Response> => {
    try {
      if (req.method !== "GET" && req.method !== "HEAD") assertSameOrigin(req);
      return await fn(req, ...args);
    } catch (err) {
      return errorResponse(err);
    }
  };
}

export function errorResponse(err: unknown) {
  if (err instanceof HttpError) return json({ error: err.message, ...err.extra }, err.status);
  if (err instanceof ZodError) {
    const first = err.issues[0];
    return json({ error: first?.message || "Dados inválidos." }, 400);
  }
  if (err instanceof ConfigError) return json({ error: err.message }, 503);
  console.error("[erro]", err);
  return json({ error: "Algo deu errado no servidor. Tente de novo em instantes." }, 500);
}
