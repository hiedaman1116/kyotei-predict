# 競艇データ予想PWA — 運用マニュアル

プログラミング未経験の方向けに、公開後の運用に必要な手順だけをまとめています。実装済みの機能の詳細はプロジェクトの計画書（Claudeとのやり取り）を参照してください。

## 全体構成

- **Webアプリ本体**: Next.js（このリポジトリ）。Vercelにデプロイ。
- **データベース**: Supabase（Postgres）。レース情報・予想・的中率を保存。
- **データ取得バッチ**: GitHub Actions。BoatraceOpenAPIから定期的にデータを取り込み、Supabaseに保存。
- **決済**: note有料マガジン（外部サービス）。詳細予想はnoteの有料記事として配信し、PWAから誘導リンクを貼る。

## 1. Supabaseのセットアップ（初回のみ）

1. https://supabase.com でアカウント作成し、新規プロジェクトを作成する。
2. プロジェクト作成後、左メニューの「SQL Editor」を開く。
3. `supabase/migrations/0001_init_schema.sql` の内容を全部コピーして貼り付け、実行する。これでテーブル一式が作成される。
4. 左メニューの「Project Settings」→「API」から以下をメモする。
   - `Project URL` → これが `SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` キー → これが `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` キー → これが `SUPABASE_SERVICE_ROLE_KEY`（**絶対に外部に公開しない**。GitHub Actions Secretsにのみ設定する）

## 2. ローカルで動作確認する

1. `.env.example` を `.env.local` という名前でコピーする。
2. `.env.local` に上記でメモした値を入力する（`SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_URL` は同じ値）。
3. 依存パッケージをインストール: `npm install`
4. データを試しに取り込む:
   ```
   npx tsx scripts/fetch-programs.ts
   npx tsx scripts/fetch-previews.ts
   npx tsx scripts/generate-predictions.ts
   ```
5. 開発サーバーを起動: `npm run dev`
6. スマホのブラウザ（または PCブラウザの「デバイスモード」）で `http://localhost:3000` を開いて表示を確認する。

## 3. GitHubリポジトリを作成してバッチを自動化する

1. GitHubでこのフォルダ（`kyotei-predict`）を新規リポジトリとしてpushする。
2. リポジトリの「Settings」→「Secrets and variables」→「Actions」で以下のSecretsを登録する。
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. `.github/workflows/` 内の4つのワークフローが登録した時刻に自動で動く。「Actions」タブの「Run workflow」ボタンで手動実行・動作確認もできる。

## 4. Vercelにデプロイする

1. https://vercel.com でアカウント作成し、GitHubリポジトリを連携してインポートする。
2. 「Root Directory」をこのフォルダ（`kyotei-predict`）に指定する。
3. 環境変数に以下を設定する（Vercelのダッシュボードから。`.env.local`はコミットしない）。
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_NOTE_URL`（後述）
4. デプロイ完了後に発行されるURLにスマホでアクセスし、共有メニューから「ホーム画面に追加」でPWAとしてインストールできる。

## 5. note連携（課金）のセットアップ

1. https://note.com でクリエイター登録し、「有料マガジン」を作成する。
2. 詳細予想（全艇のスコア順位など）を有料記事として定期投稿する。
3. その有料記事（またはマガジン）のURLを、Vercelの環境変数 `NEXT_PUBLIC_NOTE_URL` に設定して再デプロイする。PWA内の「全艇の詳細予想はnoteで公開中」ボタンがそのURLにリンクする。

## 6. 日々の運用でやること

- データ取得・予想生成・的中率集計はすべてGitHub Actionsが自動で行うので、基本的に操作不要。
- 「Actions」タブで実行が失敗していないか時々確認する。
- note側の有料記事投稿は手動（予想内容のコメント追記など、人の目を入れたい場合はここで調整できる）。

## 注意事項

- BoatraceOpenAPIは非公式・無保証のAPIのため、まれにデータが取得できない・更新が遅れることがある。
- 予想スコアの重み付けは `scripts/lib/scoring/weights.json` で調整できる（数値を変えるだけで反映される）。
- 表示文言（免責事項など）は `app/components/Disclaimer.tsx` で一括管理している。
