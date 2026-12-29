
import { useCallback, useEffect, useState } from 'react';
import { Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { receiverService } from '../../services/appServices.js';
import ConfirmModal from '../../components/common/ConfirmModal.jsx';
import { EmptyState, ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDateTime,
  formatStatusLabel,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function ReceiverRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const [reviewTarget, setReviewTarget] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await receiverService.getMyRequests();
      setRequests(list);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load your requests.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleCancel = async () => {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await receiverService.cancelRequest(cancelTarget._id);
      toast.success('Request cancelled.');
      setCancelTarget(null);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not cancel request.'));
    } finally {
      setCancelling(false);
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    if (comment.trim().length < 5) {
      toast.error('Please write a short review comment (at least 5 characters).');
      return;
    }

    setSubmittingReview(true);
    try {
      await receiverService.submitReview({
        requestId: reviewTarget._id,
        donationId: reviewTarget.donationId,
        rating,
        comment: comment.trim(),
      });
      toast.success('Thank you for submitting your review.');
      setReviewTarget(null);
      setComment('');
      setRating(5);
      await load();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not submit review.'));
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <PageLoader label="Loading your requests..." />;
  if (error) return <ErrorBanner message={error} onRetry={load} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          My requests
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Monitor pickup request statuses, cancel active requests, or review completed pickups.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          title="No requests yet"
          description="Browse available food donations to submit your first pickup request."
        />
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r._id} className="bg-white rounded-xl border border-[#E2E8E4] p-5 sm:p-6">
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280]">
                    <span className={`font-semibold ${getStatusTextClass(r.status)}`}>
                      {formatStatusLabel(r.status)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{formatDateTime(r.createdAt)}</span>
                  </div>

                  <h2 className="text-base font-semibold text-[#1F2937]">
                    {r.donation?.title || 'Donation Listing'}
                  </h2>

                  <p className="text-sm text-[#4B5563]">
                    Donor:{' '}
                    <span className="font-medium text-[#1F2937]">
                      {r.donor?.organizationName || r.donor?.name || 'Verified Donor'}
                    </span>
                    {r.donation?.city ? ` · ${r.donation.city}` : ''}
                  </p>

                  <p className="text-sm text-[#4B5563] tabular-nums">
                    Requested quantity:{' '}
                    <span className="font-semibold text-[#1F2937]">
                      {r.requestedQuantity} {r.donation?.unit || ''}
                    </span>
                  </p>

                  {r.hasReviewed && r.review && (
                    <p className="text-xs text-[#166534] pt-1">
                      Reviewed ({r.review.rating}/5 stars)
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {(r.status === 'pending' || r.status === 'accepted') && (
                    <button
                      type="button"
                      onClick={() => setCancelTarget(r)}
                      className="px-4 py-2 text-xs font-medium text-red-700 bg-white border border-red-200 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Cancel Request
                    </button>
                  )}

                  {r.status === 'completed' && !r.hasReviewed && (
                    <button
                      type="button"
                      onClick={() => {
                        setReviewTarget(r);
                        setRating(5);
                        setComment('');
                      }}
                      className="px-4 py-2 text-xs font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
                    >
                      Write Review
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmModal
        open={Boolean(cancelTarget)}
        title="Cancel pickup request?"
        description={`Are you sure you want to cancel your request for "${cancelTarget?.donation?.title || 'this donation'}"?`}
        confirmLabel="Cancel Request"
        destructive
        loading={cancelling}
        onConfirm={handleCancel}
        onClose={() => setCancelTarget(null)}
      />

      {reviewTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-[2px]"
          onClick={() => setReviewTarget(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-white rounded-xl border border-[#E2E8E4] p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-[#1F2937]">Leave a review</h2>
                <p className="text-xs text-[#6B7280] mt-0.5">
                  {reviewTarget.donation?.title}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg"
                aria-label="Close review modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="mt-5 space-y-4">
              <div>
                <span className="block text-sm font-medium text-[#1F2937] mb-2">
                  Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 rounded hover:bg-[#ECFDF5] transition-colors"
                      aria-label={`Rate ${star} star${star === 1 ? '' : 's'}`}
                    >
                      <Star
                        className={`w-6 h-6 ${
                          star <= rating
                            ? 'fill-[#10B981] text-[#10B981]'
                            : 'text-gray-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-[#6B7280] tabular-nums">
                    {rating}/5
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="rev-comment"
                  className="block text-sm font-medium text-[#1F2937] mb-1.5"
                >
                  Comment
                </label>
                <textarea
                  id="rev-comment"
                  rows={4}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share food quality, packaging, and pickup coordination experience..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setReviewTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-[#4B5563] border border-[#D4DDD8] rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg disabled:opacity-60"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
