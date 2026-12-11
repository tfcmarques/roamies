import { createClient, isAuthRetryableFetchError } from "@supabase/supabase-js";
import type { Database } from "./database.types";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) throw new Error("Missing Supabase env vars, see .env.example");

// Browser only: the session in localStorage is the "remember this browser" key.
// A local stack goes through the same-origin proxy in next.config.ts, so it also works over ngrok.
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost)[:/]/.test(url);
export const supabase = createClient<Database>(
  isLocal && typeof window !== "undefined" ? `${window.location.origin}/supabase` : url,
  key,
);

let session: Promise<void> | null = null;

/** Signs this browser in anonymously once. Call before any query. */
export function ensureSession() {
  session ??= (async () => {
    const { data, error } = await supabase.auth.getSession();
    // Offline: keep the stored session. Anything else means this browser's user is gone (cleaned
    // up after its trips), so start over.
    if (isAuthRetryableFetchError(error)) throw error;
    if (data.session) return;
    const signIn = await supabase.auth.signInAnonymously();
    if (signIn.error) throw signIn.error;
  })().catch((error) => {
    session = null;
    throw error;
  });
  return session;
}
