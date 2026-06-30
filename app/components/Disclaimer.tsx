export function Disclaimer() {
  return (
    <footer className="mt-auto px-4 py-6 text-xs leading-relaxed text-slate-500" style={{borderTop: "1px solid rgba(255,255,255,0.08)"}}>

      <p>
        本サービスは、モーターボート競走法に基づく公営競技（ボートレース）の公開情報を基にした統計的分析情報を提供するものであり、的中や利益を保証するものではありません。
      </p>
      <p className="mt-2">
        本サービスのレースデータはBoatraceOpenAPI（非公式・無保証）および公式サイト公開データに基づいています。正確性・完全性は保証されません。
      </p>
      <p className="mt-2 font-medium">
        20歳未満の方の購入はできません。ボートレースは適度に楽しみましょう。のめり込みに不安を感じたら、最寄りの精神保健福祉センター等にご相談ください。
      </p>
    </footer>
  );
}
