import { requireUser } from "@/lib/auth";
import { loadAppData } from "@/lib/data";
import { handler, json } from "@/lib/http";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const user = await requireUser();
  return json(await loadAppData(user));
});
