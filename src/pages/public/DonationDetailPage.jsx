
import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, MapPin, Building2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { publicService } from '../../services/publicService.js';
import { receiverService } from '../../services/appServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FoodImage from '../../components/common/FoodImage.jsx';
import { ErrorBanner, PageLoader } from '../../components/common/LoadingState.jsx';
import {
  formatDateTime,
  formatStatusLabel,
  getDeadlineSummary,
  getErrorMessage,
  getStatusTextClass,
} from '../../utils/formatters.js';

export default function DonationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();

  const [donation, setDonation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [requestedQuantity, setRequestedQuantity] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    publicService
      .getDonationById(id)
      .then((data) => {
        if (!active) return;
        setDonation(data);
        setRequestedQuantity(String(Math.min(data?.quantity || 1, 10)));
      })
      .catch((err) => {
        if (active) {
          setError(getErrorMessage(err, 'Donation listing could not be found.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleRequestSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      navigate('/login', { state: { from: location } });
      return;
    }

    if (user?.role !== 'receiver') {
      toast.error('Only receiver accounts can request food donations.');
      return;
    }

    const qty = Number(requestedQuantity);

    if (!Number.isInteger(qty) || qty <= 0) {
      toast.error('Enter a valid requested quantity.');
      return;
    }

    if (qty > donation.quantity) {
      toast.error(`Maximum available quantity is ${donation.quantity} ${donation.unit}.`);
      return;
    }

    setSubmitting(true);

    try {
      await receiverService.createRequest({
        donationId: donation._id,
        requestedQuantity: qty,
        message: message.trim(),
      });

      toast.success('Donation request submitted successfully.');
      navigate('/receiver/requests');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to submit donation request.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading donation details..." />;

  if (error || !donation) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Explore Donations
        </Link>

        <ErrorBanner message={error || 'Listing not found.'} />
      </div>
    );
  }

  const deadline = getDeadlineSummary(donation.pickupDeadline);

  const normalizedStatus = String(donation.status || '').toLowerCase();
  const canRequest =
    (normalizedStatus === 'available' || normalizedStatus === 'requested') &&
    Number(donation.quantity) > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#166534] hover:underline"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Explore Donations
      </Link>

      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-2xl overflow-hidden bg-[#F1F5F3] border border-[#E2E8E4]">
            <FoodImage
              src={donation.imageUrl || donation.image}
              alt={donation.title}
              category={donation.category}
              className="w-full h-72 sm:h-96"
            />
          </div>

          <div className="bg-white rounded-xl border border-[#E2E8E4] p-6 sm:p-7">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#6B7280]">
              <span>{donation.category}</span>
              <span aria-hidden="true">·</span>

              <span className={`font-semibold ${getStatusTextClass(donation.status)}`}>
                {formatStatusLabel(donation.status)}
              </span>

              {donation.foodType && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{donation.foodType}</span>
                </>
              )}
            </div>

            <h1 className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
              {donation.title}
            </h1>

            <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed whitespace-pre-line">
              {donation.description}
            </p>

            <div className="mt-6 pt-6 border-t border-[#EEF2EF] grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-[#166534] shrink-0 mt-1" />

                <div>
                  <p className="font-medium text-[#1F2937]">Pickup location</p>
                  <p className="text-[#4B5563] mt-0.5">{donation.pickupAddress}</p>
                  <p className="text-[#6B7280]">{donation.city}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <CalendarClock className="w-4 h-4 text-[#166534] shrink-0 mt-1" />

                <div>
                  <p className="font-medium text-[#1F2937]">Pickup deadline</p>

                  <p className="text-[#4B5563] mt-0.5 tabular-nums">
                    {formatDateTime(donation.pickupDeadline)}
                  </p>

                  <p
                    className={`text-xs mt-0.5 tabular-nums ${
                      deadline.urgent
                        ? 'text-amber-700 font-medium'
                        : 'text-[#6B7280]'
                    }`}
                  >
                    {deadline.label}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <aside className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-[#E2E8E4] p-6">
            <p className="text-xs text-[#6B7280]">Available Quantity</p>

            <p className="mt-1 font-display text-3xl font-bold text-[#166534] tabular-nums">
              {donation.quantity} {donation.unit}
            </p>

            <div className="mt-5 pt-5 border-t border-[#EEF2EF] flex items-start gap-3">
              <Building2 className="w-4 h-4 text-[#166534] shrink-0 mt-1" />

              <div className="text-sm">
                <p className="font-semibold text-[#1F2937]">
                  {donation.donor?.organizationName ||
                    donation.organizationName ||
                    'Verified Donor'}
                </p>

                <p className="text-[#4B5563]">
                  {donation.donor?.name ||
                    donation.donorName ||
                    'Community donor'}
                </p>

                {donation.donor?.city && (
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {donation.donor.city}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-[#EEF2EF]">
              {!canRequest ? (
                <p className="text-sm text-[#6B7280]">
                  This listing is currently{' '}
                  {formatStatusLabel(donation.status).toLowerCase()} and cannot
                  accept new requests.
                </p>
              ) : !isAuthenticated ? (
                <div className="space-y-3">
                  <p className="text-sm text-[#4B5563]">
                    Sign in with a receiver account to request pickup of this
                    donation.
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      navigate('/login', { state: { from: location } })
                    }
                    className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors"
                  >
                    Sign In to Request Donation
                  </button>
                </div>
              ) : user?.role !== 'receiver' ? (
                <p className="text-sm text-[#6B7280]">
                  Signed in as{' '}
                  <span className="font-medium text-[#1F2937]">
                    {formatStatusLabel(user?.role)}
                  </span>
                  . Switch to a receiver account to submit pickup requests.
                </p>
              ) : (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <h2 className="text-base font-semibold text-[#1F2937]">
                    Request this donation
                  </h2>

                  <div>
                    <label
                      htmlFor="req-qty"
                      className="block text-sm font-medium text-[#1F2937] mb-1.5"
                    >
                      Requested Quantity ({donation.unit})
                    </label>

                    <input
                      id="req-qty"
                      type="number"
                      min="1"
                      step="1"
                      max={donation.quantity}
                      value={requestedQuantity}
                      onChange={(e) => setRequestedQuantity(e.target.value)}
                      required
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
                    />

                    <p className="mt-1 text-xs text-[#6B7280] tabular-nums">
                      Up to {donation.quantity} {donation.unit} available.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="req-msg"
                      className="block text-sm font-medium text-[#1F2937] mb-1.5"
                    >
                      Note for donor
                    </label>

                    <textarea
                      id="req-msg"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Share pickup window or number of families served..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full px-4 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
                  >
                    {submitting
                      ? 'Submitting request...'
                      : 'Request Donation'}
                  </button>
                </form>
              )}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
