"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api-client";
import type { AppData, PublicUser } from "@/lib/types";

interface Store {
  data: AppData | null;
  error: string;
  reload: () => Promise<void>;
  toast: (message: string) => void;
  user: PublicUser;
}

const Ctx = createContext<Store | null>(null);

export function DataProvider({ user, children }: { user: PublicUser; children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [error, setError] = useState("");
  const [toastMsg, setToastMsg] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const reload = useCallback(async () => {
    try {
      const d = await api<AppData>("/api/data");
      setData(d);
      setError("");
    } catch (err) {
      setError((err as Error).message);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const toast = useCallback((message: string) => {
    setToastMsg(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastMsg(""), 3000);
  }, []);

  return (
    <Ctx.Provider value={{ data, error, reload, toast, user: data?.user ?? user }}>
      {children}
      {toastMsg && (
        <div className="toast" role="status">
          {toastMsg}
        </div>
      )}
    </Ctx.Provider>
  );
}

export function useStore() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useStore fora do DataProvider");
  return ctx;
}
