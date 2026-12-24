import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { FOOD_CATEGORIES, FOOD_TYPES } from '../../config/api.js';
import { aiService } from '../../services/appServices.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FoodImage from '../../components/common/FoodImage.jsx';
import { EmptyState, ErrorBanner } from '../../components/common/LoadingState.jsx';
import { formatDateTime, getErrorMessage } from '../../utils/formatters.js';

export default function AiRecommendationsPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    city: user?.city || '',
    category: '',
    minQuantity: '',
    dietaryPreference: '',
    latitude: '',
    longitude: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload = {
        city: form.city.trim() || undefined,
        category: form.category || undefined,
        minQuantity: form.minQuantity ? Number(form.minQuantity) : undefined,
        dietaryPreference: form.dietaryPreference || undefined,
        latitude: form.latitude !== '' ? Number(form.latitude) : undefined,
        longitude: form.longitude !== '' ? Number(form.longitude) : undefined,
      };
      const data = await aiService.getRecommendations(payload);
      setResult(data);
    } catch (err) {
      const msg = getErrorMessage(err, 'Unable to fetch AI recommendations right now.');
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#D4DDD8] bg-white text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534]';

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10 space-y-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          AI food recommendations
        </h1>
        <p className="mt-2 text-sm sm:text-base text-[#4B5563]">
          Describe your pickup city, food category, minimum quantity, and dietary preferences to rank the most urgent and relevant available donations.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#E2E8E4] p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="ai-city" className="block text-sm font-medium text-[#1F2937] mb-1.5">City</label>
            <input
              id="ai-city"
              type="text"
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              placeholder="e.g. San Francisco"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="ai-category" className="block text-sm font-medium text-[#1F2937] mb-1.5">Food Category</label>
            <select
              id="ai-category"
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              className={inputClass}
            >
              <option value="">Any category</option>
              {FOOD_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ai-minqty" className="block text-sm font-medium text-[#1F2937] mb-1.5">Minimum Quantity</label>
            <input
              id="ai-minqty"
              type="number"
              min="0"
              value={form.minQuantity}
              onChange={(e) => setForm((p) => ({ ...p, minQuantity: e.target.value }))}
              placeholder="e.g. 15"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="ai-diet" className="block text-sm font-medium text-[#1F2937] mb-1.5">Dietary Preference</label>
            <select
              id="ai-diet"
              value={form.dietaryPreference}
              onChange={(e) => setForm((p) => ({ ...p, dietaryPreference: e.target.value }))}
              className={inputClass}
            >
              <option value="">Any preference</option>
              {FOOD_TYPES.map((ft) => (
                <option key={ft} value={ft}>{ft}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label htmlFor="ai-lat" className="block text-sm font-medium text-[#1F2937] mb-1.5">Latitude (optional)</label>
            <input
              id="ai-lat"
              type="number"
              step="any"
              value={form.latitude}
              onChange={(e) => setForm((p) => ({ ...p, latitude: e.target.value }))}
              placeholder="37.7749"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="ai-lng" className="block text-sm font-medium text-[#1F2937] mb-1.5">Longitude (optional)</label>
            <input
              id="ai-lng"
              type="number"
              step="any"
              value={form.longitude}
              onChange={(e) => setForm((p) => ({ ...p, longitude: e.target.value }))}
              placeholder="-122.4194"
              className={`${inputClass} tabular-nums`}
            />
          </div>
          <div className="lg:col-span-2 flex sm:justify-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-6 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loading ? 'Analyzing listings...' : 'Find Best Matches'}
            </button>
          </div>
        </div>
      </form>

      {error && <ErrorBanner message={error} />}

      {result && (
        <div className="space-y-6">
          <div className="bg-[#ECFDF5] border border-[#10B981]/25 rounded-xl p-5">
            <p className="text-xs font-semibold text-[#166534]">AI Recommendation Summary</p>
            <p className="mt-1.5 text-sm text-[#1F2937] leading-relaxed">{result.summary}</p>
          </div>

          {!result.recommendations || result.recommendations.length === 0 ? (
            <EmptyState
              title="No matching recommendations found"
              description="Try widening your city, category, or minimum quantity preferences."
            />
          ) : (
            <div className="space-y-4">
              {result.recommendations.map((rec, idx) => {
                const d = rec.donation || rec;
                const dist = rec.distanceKm ?? d.distanceKm;
                return (
                  <article
                    key={d._id || idx}
                    className="bg-white rounded-xl border border-[#E2E8E4] overflow-hidden grid grid-cols-1 md:grid-cols-12"
                  >
                    <div className="md:col-span-4 bg-[#F1F5F3]">
                      <FoodImage
                        src={d.imageUrl || d.image}
                        alt={d.title}
                        category={d.category}
                        className="w-full h-48 md:h-full"
                      />
                    </div>
                    <div className="md:col-span-8 p-5 sm:p-6 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B7280]">
                          <span className="font-semibold text-[#166534] tabular-nums">
                            Match score: {rec.matchScore ?? '—'}%
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-amber-700">{rec.urgencyLabel || 'Standard'}</span>
                          <span aria-hidden="true">·</span>
                          <span>{d.category}</span>
                          {typeof dist === 'number' && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="tabular-nums">{dist} km away</span>
                            </>
                          )}
                        </div>
                        <h2 className="mt-2 text-lg font-semibold text-[#1F2937]">{d.title}</h2>
                        <p className="mt-1.5 text-sm text-[#4B5563] leading-relaxed">{rec.reason}</p>
                        <p className="mt-3 text-xs text-[#6B7280] tabular-nums">
                          {d.quantity} {d.unit} · {d.city} · Pickup before {formatDateTime(d.pickupDeadline)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#F0F4F1]">
                        <span className="text-xs text-[#6B7280]">
                          {d.organizationName || d.donorName || 'Verified donor'}
                        </span>
                        <Link
                          to={`/donations/${d._id}`}
                          className="px-4 py-2 text-xs font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
                        >
                          View & Request Donation
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
