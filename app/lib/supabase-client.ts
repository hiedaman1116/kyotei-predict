import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL / NEXT_PUBLIC_SUPABASE_ANON_KEY が環境変数に設定されていません",
  );
}

// anon keyはRLSの公開読み取りポリシーの範囲でのみデータを返すため、ブラウザ・サーバー双方で安全に使える
export const supabase = createClient(url, anonKey);
