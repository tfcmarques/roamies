import assert from "node:assert/strict";
import { after, beforeEach, test } from "node:test";
import { AuthApiError, AuthRetryableFetchError } from "@supabase/supabase-js";

process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:9";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = "test";
const { ensureSession, supabase } = await import("./supabase.ts");
after(() => supabase.auth.stopAutoRefresh());

let signIns;
let stored;
beforeEach(() => {
  signIns = 0;
  supabase.auth.getSession = async () => stored;
  supabase.auth.signInAnonymously = async () => {
    signIns++;
    return { error: null };
  };
});

// In this order: a success is remembered for the rest of the page's life.
test("offline keeps the stored identity and can be retried", async () => {
  stored = { data: { session: null }, error: new AuthRetryableFetchError("offline", 0) };
  await assert.rejects(ensureSession());
  assert.equal(signIns, 0);
});

test("a cleaned-up identity signs in afresh, once", async () => {
  stored = { data: { session: null }, error: new AuthApiError("gone", 400, "refresh_token_not_found") };
  await Promise.all([ensureSession(), ensureSession()]);
  assert.equal(signIns, 1);
});
