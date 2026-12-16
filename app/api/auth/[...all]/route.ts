import { toNextJsHandler } from "better-auth/next-js";
import { getAuthOptions } from "@/lib/auth/config";
import { getAuth } from "@/lib/auth/server";

/** Every sign-in request lands here and is handed to Better Auth. */
async function handle(request: Request): Promise<Response> {
  // No accounts configured: behave as if this address does not exist.
  if (!getAuthOptions().enabled) return new Response("Not found", { status: 404 });

  const { GET, POST } = toNextJsHandler(getAuth());
  return request.method === "GET" ? GET(request) : POST(request);
}

export { handle as GET, handle as POST };
