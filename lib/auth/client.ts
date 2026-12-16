/**
 * The browser side of sign-in. Loaded only when someone opens the sign-in
 * panel or signs out, so guests never download it.
 */
import { magicLinkClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({ plugins: [magicLinkClient()] });
