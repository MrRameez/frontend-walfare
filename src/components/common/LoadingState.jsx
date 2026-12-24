import { AlertCircle } from 'lucide-react';

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="min-h-[45vh] flex flex-col items-center justify-center gap-3 px-4 py-12">
      <div className="w-7 h-7 rounded-full border-2 border-[#D1FAE5] border-t-[#166534] animate-spin" />
      <p className="text-sm text-[#4B5563]">{label}</p>
    </div>
  );
}

export function CardSkeletonGrid({ count = 3 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden animate-pulse"
        >
          <div className="h-44 bg-gray-100" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-1/3 bg-gray-100 rounded" />
            <div className="h-5 w-4/5 bg-gray-100 rounded" />
            <div className="h-3 w-2/3 bg-gray-100 rounded" />
            <div className="h-9 w-full bg-gray-100 rounded-lg mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50/70 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
        <p className="text-sm text-red-800">{message || 'Unable to load data right now.'}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="self-start sm:self-auto px-3.5 py-1.5 text-xs font-medium text-red-800 bg-white border border-red-200 rounded-lg hover:bg-red-50 transition-colors whitespace-nowrap shrink-0"
        >
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="rounded-xl border border-[#E2E8E4] bg-white px-6 py-12 text-center">
      <h3 className="text-base font-semibold text-[#1F2937]">{title}</h3>
      <p className="mt-2 text-sm text-[#4B5563] max-w-md mx-auto leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 px-4 py-2 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
