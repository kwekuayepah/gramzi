import { headers } from "next/headers";
import { getAuthOptions } from "./config";
import { getAuth } from "./server";

export type SessionUser = { id: string; email: string };

/**
 * The signed-in person for the current request, or null. This is the one
 * place identity comes from: every action that reads or writes someone's data
 * calls it and uses the id it returns.
 */
export async function getSessionUser(): Promise<SessionUser | null> {
  if (!getAuthOptions().enabled) return null;
  const session = await getAuth().api.getSession({ headers: await headers() });
  if (!session) return null;
  return { id: session.user.id, email: session.user.email };
}
