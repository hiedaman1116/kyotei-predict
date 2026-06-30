import Link from "next/link";
import { getAccuracyHistory } from "../lib/queries";
import { AccuracyChart } from "../components/AccuracyChart";

export const dynamic = "force-dynamic";

export default async function AccuracyPage() {
  const rows = await getAccuracyHistory(30);

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link href="/" className="text-sm text-gray-500">
        ← レース一覧へ
      </Link>
      <h1 className="mt-2 mb-4 text-lg font-bold">1着予想 的中率実績</h1>
      <AccuracyChart rows={rows} />
    </div>
  );
}
