import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { MEDIA_ASSETS } from '../../config/api.js';
import { publicService } from '../../services/publicService.js';
import { getErrorMessage } from '../../utils/formatters.js';
import DonationCard from '../../components/cards/DonationCard.jsx';
import ContactForm from '../../components/forms/ContactForm.jsx';
import { CardSkeletonGrid, ErrorBanner } from '../../components/common/LoadingState.jsx';

export default function HomePage() {
  const [stats, setStats] = useState(null);
  const [statsError, setStatsError] = useState('');
  const [donations, setDonations] = useState([]);
  const [donationsLoading, setDonationsLoading] = useState(true);
  const [donationsError, setDonationsError] = useState('');
  const [reviews, setReviews] = useState([]);
  const [reviewsError, setReviewsError] = useState('');

  useEffect(() => {
    let active = true;

    publicService
      .getStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setStatsError(getErrorMessage(err, 'Unable to load platform statistics.'));
      });

    publicService
      .getDonations({ status: 'available' })
      .then((list) => {
        if (active) setDonations(list.slice(0, 3));
      })
      .catch((err) => {
        if (active) setDonationsError(getErrorMessage(err, 'Unable to load featured donations.'));
      })
      .finally(() => {
        if (active) setDonationsLoading(false);
      });

    publicService
      .getReviews()
      .then((list) => {
        if (active) setReviews(list.slice(0, 3));
      })
      .catch((err) => {
        if (active) setReviewsError(getErrorMessage(err, 'Unable to load community reviews.'));
      });

    return () => {
      active = false;
    };
  }, []);

  const statItems = stats
    ? [
        { label: 'Total Donations Logged', value: stats.totalDonations ?? 0 },
        { label: 'Available Listings Now', value: stats.availableDonations ?? 0 },
        { label: 'Completed Pickups', value: stats.completedDonations ?? 0 },
        { label: 'Partner Donors & NGOs', value: (stats.totalDonors ?? 0) + (stats.totalReceivers ?? 0) },
      ]
    : [];

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 lg:pt-16 lg:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <h1
              className="font-display font-bold tracking-tight text-[#1F2937] leading-[1.08]"
              style={{ fontSize: 'clamp(2.25rem, 4.1vw, 3.65rem)' }}
            >
              Redirect surplus food to communities before it goes to waste.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-[#4B5563] leading-relaxed max-w-xl">
              FoodBridge AI connects restaurants, grocery stores, and individual donors directly with verified NGOs, shelters, and charities—supported by intelligent food matching and clear pickup scheduling.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors whitespace-nowrap"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center justify-center px-6 py-3 text-sm font-medium text-[#166534] bg-white border border-[#D4DDD8] hover:border-[#166534] rounded-lg transition-colors whitespace-nowrap"
              >
                Explore Donations
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-2xl overflow-hidden bg-[#E5ECE8] h-full min-h-[300px] sm:min-h-[380px]">
              <img
                src={MEDIA_ASSETS.hero}
                alt="Fresh rescued produce and artisan loaves arranged at a sunlit community food hub"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Full-width live KPI strip below hero */}
        <div className="mt-10 pt-8 border-t border-[#E2E8E4]">
          {statsError ? (
            <ErrorBanner message={statsError} />
          ) : stats ? (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {statItems.map((item) => (
                <div key={item.label}>
                  <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#166534] tabular-nums">
                    {Number(item.value).toLocaleString()}
                  </p>
                  <p className="mt-1 text-sm text-[#4B5563]">{item.label}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 animate-pulse">
              {[0, 1, 2, 3].map((idx) => (
                <div key={idx} className="space-y-2">
                  <div className="h-9 w-20 bg-gray-200 rounded" />
                  <div className="h-4 w-36 bg-gray-200 rounded" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="bg-white border-y border-[#E2E8E4] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
              How FoodBridge AI works
            </h2>
            <p className="mt-3 text-base text-[#4B5563] leading-relaxed">
              A straightforward workflow built for busy kitchen teams, market managers, and community coordinators.
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                num: '01.',
                title: 'List surplus food in minutes',
                body: 'Donors publish photos, category, quantity, dietary type, pickup address, and deadline from one clear dashboard.',
              },
              {
                num: '02.',
                title: 'Match with AI recommendations',
                body: 'Receivers filter nearby donations or use AI matching to rank listings by category, dietary preference, quantity, and urgency.',
              },
              {
                num: '03.',
                title: 'Confirm pickup and share feedback',
                body: 'Donors accept requests and mark pickups complete; receivers leave verified community reviews once collected.',
              },
            ].map((step) => (
              <div key={step.num} className="pt-5 border-t border-[#E2E8E4]">
                <span className="font-mono text-sm font-medium text-[#166534] tabular-nums">
                  {step.num}
                </span>
                <h3 className="mt-3 text-lg font-semibold text-[#1F2937]">{step.title}</h3>
                <p className="mt-2 text-sm text-[#4B5563] leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Available Donations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
              Featured available donations
            </h2>
            <p className="mt-2 text-base text-[#4B5563]">
              Live surplus food listings ready for pickup from local partners.
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:text-[#14532D] hover:underline whitespace-nowrap shrink-0"
          >
            View all donations
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {donationsLoading ? (
          <CardSkeletonGrid count={3} />
        ) : donationsError ? (
          <ErrorBanner message={donationsError} />
        ) : donations.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8E4] bg-white p-10 text-center">
            <p className="text-sm text-[#4B5563]">
              No active food donations are listed right now. Check back soon or register as a donor to post surplus food.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {donations.map((d) => (
              <DonationCard key={d._id} donation={d} actionLabel="Inspect listing" />
            ))}
          </div>
        )}
      </section>

      {/* Donors & Receivers Split + AI Intro */}
      <section className="bg-white border-y border-[#E2E8E4] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
            <div className="rounded-xl border border-[#E2E8E4] bg-[#F8FAF9] p-8 flex flex-col">
              <p className="text-xs font-medium text-[#166534]">For Restaurants, Grocers & Donors</p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#1F2937]">
                Turn end-of-day surplus into community impact
              </h3>
              <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
                Publish available crates, loaves, or prepared meals in seconds, manage incoming receiver requests, and track every completed handoff in one tidy workspace.
              </p>
              <div className="mt-6 pt-5 border-t border-[#E2E8E4] mt-auto">
                <Link
                  to="/register"
                  state={{ defaultRole: 'donor' }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
                >
                  Register as a donor
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2E8E4] bg-[#F8FAF9] p-8 flex flex-col">
              <p className="text-xs font-medium text-[#166534]">For NGOs, Shelters & Charities</p>
              <h3 className="mt-2 text-2xl font-bold tracking-tight text-[#1F2937]">
                Source reliable food closer to your kitchen
              </h3>
              <p className="mt-3 text-sm text-[#4B5563] leading-relaxed">
                Browse live donations by category, city, and pickup deadline. Submit quantity-specific requests directly to donors and leave verified feedback after pickup.
              </p>
              <div className="mt-6 pt-5 border-t border-[#E2E8E4] mt-auto">
                <Link
                  to="/register"
                  state={{ defaultRole: 'receiver' }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#166534] hover:underline"
                >
                  Register as a receiver
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>

          {/* AI Recommendation Introduction */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center rounded-2xl bg-[#166534] text-white p-8 sm:p-10 lg:p-12">
            <div className="lg:col-span-7">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                AI-powered matching that prioritizes urgency and fit
              </h2>
              <p className="mt-3 text-sm sm:text-base text-white/85 leading-relaxed max-w-2xl">
                Stop scanning long lists when perishable food is waiting. Enter your city, preferred food category, minimum quantity, and dietary requirements to receive ranked recommendations with clear match scores and reasoning—or ask the FoodBridge AI Assistant directly.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <Link
                to="/ai/recommendations"
                className="px-5 py-2.5 text-sm font-medium text-[#166534] bg-white hover:bg-[#ECFDF5] rounded-lg transition-colors whitespace-nowrap"
              >
                Try AI Recommendations
              </Link>
              <Link
                to="/ai/chat"
                className="px-5 py-2.5 text-sm font-medium text-white border border-white/35 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
              >
                Open AI Assistant
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials from backend reviews */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        <div className="max-w-2xl mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
            Community feedback
          </h2>
          <p className="mt-2 text-base text-[#4B5563]">
            Verified reviews submitted by receivers after completed food pickups.
          </p>
        </div>

        {reviewsError ? (
          <ErrorBanner message={reviewsError} />
        ) : reviews.length === 0 ? (
          <div className="rounded-xl border border-[#E2E8E4] bg-white p-10 text-center">
            <p className="text-sm text-[#4B5563]">No reviews have been published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((rev) => (
              <figure
                key={rev._id}
                className="flex flex-col rounded-xl border border-[#E2E8E4] bg-white p-6"
              >
                <div className="flex items-center gap-0.5 text-[#166534]" aria-label={`${rev.rating} out of 5 stars`}>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <Star
                      key={idx}
                      className={`w-4 h-4 ${idx < rev.rating ? 'fill-[#10B981] text-[#10B981]' : 'text-gray-200'}`}
                    />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm text-[#374151] leading-relaxed flex-1">
                  “{rev.comment}”
                </blockquote>
                <figcaption className="mt-5 pt-4 border-t border-[#F0F4F1]">
                  <p className="text-sm font-semibold text-[#1F2937]">{rev.receiver?.name || 'Verified Receiver'}</p>
                  <p className="text-xs text-[#6B7280] mt-0.5">
                    {rev.receiver?.organizationName || 'Verified Receiver'}
                    {rev.donor?.organizationName ? ` · Pickup from ${rev.donor.organizationName}` : ''}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </section>

      {/* Contact Form Section */}
      <section className="bg-white border-t border-[#E2E8E4] py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
                Ready to reduce food waste in your city?
              </h2>
              <p className="mt-3 text-base text-[#4B5563] leading-relaxed">
                Reach out for restaurant onboarding, charity verification, or questions about coordinating surplus food donations with FoodBridge AI.
              </p>
              <div className="mt-8 space-y-4 text-sm text-[#4B5563]">
                <div>
                  <p className="font-semibold text-[#1F2937]">Direct onboarding</p>
                  <p className="mt-0.5">Create a Donor or Receiver account right away to start listing or requesting food.</p>
                </div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 font-semibold text-[#166534] hover:underline"
                >
                  Create your account
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
            <div className="lg:col-span-7 bg-[#F8FAF9] border border-[#E2E8E4] rounded-2xl p-6 sm:p-8">
              <ContactForm compact />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
