import { Game } from "@/components/Game";
import { getAuthOptions } from "@/lib/auth/config";

export default function Home() {
  // Worked out when the site is built: which sign-in options to offer, if any.
  return <Game auth={getAuthOptions()} />;
}
