import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY が環境変数に設定されていません");
}

// バッチスクリプト専用。service_role keyはRLSを無視できるため、フロントエンドには絶対に持ち出さない
export const supabaseAdmin = createClient(url, serviceKey, {
  auth: { persistSession: false },
});
