import { useCallback, useEffect, useState } from 'react';
import { Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { FOOD_CATEGORIES } from '../../config/api.js';
import { receiverService } from '../../services/appServices.js';
import DonationCard from '../../components/cards/DonationCard.jsx';
import { CardSkeletonGrid, EmptyState, ErrorBanner } from '../../components/common/LoadingState.jsx';
import { getErrorMessage } from '../../utils/formatters.js';

export default function ReceiverBrowsePage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category !== 'all') params.category = category;
      const list = await receiverService.getDonations(params);
      setDonations(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load available donations.'));
    } finally {
      setLoading(false);
    }
  }, [search, category]);

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);

  const openRequestModal = (donation) => {
    setSelected(donation);
    setQty(String(Math.min(donation.quantity, 10)));
    setMessage('');
  };

  const handleRequest = async (e) => {
    e.preventDefault();
    if (!selected) return;
    const requestedQuantity = Number(qty);
    if (!Number.isFinite(requestedQuantity) || requestedQuantity <= 0) {
      toast.error('Enter a quantity greater than 0.');
      return;
    }
    if (requestedQuantity > selected.quantity) {
      toast.error(`Cannot exceed available ${selected.quantity} ${selected.unit}.`);
      return;
    }

    setSubmitting(true);
    try {
      await receiverService.createRequest({
        donationId: selected._id,
        requestedQuantity,
        message: message.trim(),
      });
      toast.success('Donation request submitted.');
      setSelected(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Browse available donations
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Search active listings by keyword or food category and submit pickup requests.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-[#E2E8E4] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3">
        <div className="sm:col-span-8 relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by food title, city, or organization..."
            className="w-full pl-10 pr-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
          />
        </div>
        <div className="sm:col-span-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
          >
            <option value="all">All categories</option>
            {FOOD_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <CardSkeletonGrid count={6} />
      ) : error ? (
        <ErrorBanner message={error} onRetry={load} />
      ) : donations.length === 0 ? (
        <EmptyState
          title="No available donations found"
          description="Try clearing your search or checking another food category."
          actionLabel="Clear filters"
          onAction={() => {
            setSearch('');
            setCategory('all');
          }}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {donations.map((d) => (
            <DonationCard
              key={d._id}
              donation={d}
              actionLabel="Request Donation"
              onAction={openRequestModal}
              showDistance
            />
          ))}
        </div>
      )}

      {/* Request Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-white rounded-xl border border-[#E2E8E4] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1F2937]">Request food donation</h2>
                <p className="text-xs text-[#6B7280] mt-0.5">{selected.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg"
                aria-label="Close request modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 rounded-lg bg-[#F8FAF9] border border-[#EEF2EF] px-4 py-3 text-xs text-[#4B5563] space-y-1">
              <p className="tabular-nums">
                Available: <strong className="text-[#1F2937]">{selected.quantity} {selected.unit}</strong>
              </p>
              <p>Pickup: {selected.pickupAddress}, {selected.city}</p>
              <p>Donor: {selected.organizationName || selected.donorName}</p>
            </div>

            <form onSubmit={handleRequest} className="mt-5 space-y-4">
              <div>
                <label htmlFor="modal-qty" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                  Requested Quantity ({selected.unit})
                </label>
                <input
                  id="modal-qty"
                  type="number"
                  min="1"
                  max={selected.quantity}
                  required
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
                />
              </div>
              <div>
                <label htmlFor="modal-msg" className="block text-sm font-medium text-[#1F2937] mb-1.5">
                  Message to Donor
                </label>
                <textarea
                  id="modal-msg"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share estimated pickup time or community need..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="px-4 py-2 text-sm font-medium text-[#4B5563] border border-[#D4DDD8] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
