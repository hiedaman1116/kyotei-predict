const NOTE_URL = process.env.NEXT_PUBLIC_NOTE_URL || "#";

export function PremiumCTA() {
  return (
    <a
      href={NOTE_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="block rounded-lg bg-gradient-to-r from-blue-600 to-blue-500 px-4 py-3 text-center text-sm font-semibold text-white hover:from-blue-700 hover:to-blue-600"
    >
      全艇の詳細予想・スコア根拠はnoteで公開中 →
    </a>
  );
}
