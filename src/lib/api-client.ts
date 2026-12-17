// Chamadas à API feitas pelo navegador.

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public upgrade = false,
  ) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, method = "GET", body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Sem conexão com o servidor. Verifique sua internet.", 0);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && path !== "/api/auth/login" && !path.startsWith("/api/account")) {
      window.location.href = "/entrar";
    }
    throw new ApiError((data as { error?: string }).error || "Algo deu errado. Tente novamente.", res.status, Boolean((data as { upgrade?: boolean }).upgrade));
  }
  return data as T;
}
