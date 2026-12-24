import { Link } from 'react-router-dom';
import FoodImage from '../common/FoodImage.jsx';
import {
  formatStatusLabel,
  getDeadlineSummary,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function DonationCard({ donation, actionLabel = 'View details', onAction, showDistance = false }) {
  const deadline = getDeadlineSummary(donation.pickupDeadline);
  const statusText = formatStatusLabel(donation.status);
  const statusClass = getStatusTextClass(donation.status);
  const imageSrc = donation.imageUrl || donation.image || '';

  return (
    <article className="group flex flex-col bg-white rounded-xl border border-[#E2E8E4] overflow-hidden transition-shadow duration-200 hover:shadow-md">
      <div className="relative overflow-hidden bg-[#F1F5F3]">
        <FoodImage
          src={imageSrc}
          alt={donation.title}
          category={donation.category}
          className="w-full h-48 transition-transform duration-300 group-hover:scale-[1.02]"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#6B7280]">
          <span>{donation.category}</span>
          <span aria-hidden="true">·</span>
          <span className={`font-medium ${statusClass}`}>{statusText}</span>
          {donation.foodType && (
            <>
              <span aria-hidden="true">·</span>
              <span>{donation.foodType}</span>
            </>
          )}
        </div>

        <h3 className="mt-2 text-base font-semibold text-[#1F2937] leading-snug line-clamp-2">
          {donation.title}
        </h3>

        <div className="mt-3 space-y-1 text-sm text-[#4B5563]">
          <p className="tabular-nums">
            <span className="font-semibold text-[#1F2937]">
              {donation.quantity} {donation.unit}
            </span>
            <span className="mx-1.5 text-[#9CA3AF]">·</span>
            <span>{donation.city}</span>
            {showDistance && typeof donation.distanceKm === 'number' && (
              <>
                <span className="mx-1.5 text-[#9CA3AF]">·</span>
                <span>{donation.distanceKm} km away</span>
              </>
            )}
          </p>
          <p className={`text-xs tabular-nums ${deadline.urgent ? 'text-amber-700 font-medium' : 'text-[#6B7280]'}`}>
            Pickup deadline: {deadline.label}
          </p>
        </div>

        <div className="mt-auto pt-4 border-t border-[#F0F4F1] flex items-center justify-between gap-3">
          <span className="text-xs text-[#6B7280] truncate">
            {donation.organizationName || donation.donor?.organizationName || donation.donorName || 'Verified donor'}
          </span>
          {onAction ? (
            <button
              type="button"
              onClick={() => onAction(donation)}
              className="px-3 py-1.5 text-xs font-medium text-[#166534] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {actionLabel}
            </button>
          ) : (
            <Link
              to={`/donations/${donation._id}`}
              className="text-xs font-semibold text-[#166534] hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0"
            >
              {actionLabel}
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
