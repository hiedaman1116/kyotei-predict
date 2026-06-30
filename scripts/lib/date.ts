// サーバー実行環境(UTC)に関わらず、JSTでの「今日」をYYYY-MM-DD形式で返す
export function todayJst(): string {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000);
  return jst.toISOString().slice(0, 10);
}
