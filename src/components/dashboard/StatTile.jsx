export default function StatTile({ label, value, helper, tone = 'default' }) {
  const valueClass =
    tone === 'accent'
      ? 'text-[#166534]'
      : tone === 'warn'
      ? 'text-amber-700'
      : tone === 'danger'
      ? 'text-red-700'
      : 'text-[#1F2937]';

  return (
    <div className="bg-white rounded-xl border border-[#E2E8E4] p-5">
      <p className="text-xs font-medium text-[#6B7280]">{label}</p>
      <p className={`mt-2 font-display text-3xl font-bold tracking-tight tabular-nums ${valueClass}`}>
        {value === null || value === undefined ? '—' : Number(value).toLocaleString()}
      </p>
      {helper && <p className="mt-1.5 text-xs text-[#6B7280]">{helper}</p>}
    </div>
  );
}
