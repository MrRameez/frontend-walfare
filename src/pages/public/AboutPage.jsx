import { Link } from 'react-router-dom';
import { MEDIA_ASSETS } from '../../config/api.js';

export default function AboutPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 space-y-16">
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-6">
          <h1
            className="font-display font-bold tracking-tight text-[#1F2937] leading-[1.1]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3rem)' }}
          >
            Bridging edible surplus with local hunger relief.
          </h1>
          <p className="mt-5 text-base text-[#4B5563] leading-relaxed">
            Every day, quality produce, freshly baked bread, dry pantry goods, and safely prepared meals go unclaimed simply because donors and community organizations lack a fast, structured handoff channel.
          </p>
          <p className="mt-4 text-base text-[#4B5563] leading-relaxed">
            FoodBridge AI solves that coordination gap by giving donors an easy publishing workflow, giving NGOs and shelters intelligent AI recommendations, and giving administrators transparent visibility across every city.
          </p>
        </div>
        <div className="lg:col-span-6">
          <div className="rounded-2xl overflow-hidden bg-[#E5ECE8] aspect-[4/3]">
            <img
              src={MEDIA_ASSETS.aboutCommunity}
              alt="Community volunteers packing fresh produce and bread into distribution boxes"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 border-t border-[#E2E8E4] pt-12">
        <div>
          <h2 className="text-xl font-bold text-[#1F2937]">Our Mission</h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B5563] leading-relaxed">
            Make surplus food redistribution practical for everyday businesses and charities by eliminating manual spreadsheets, unclear deadlines, and missed pickup opportunities.
          </p>
        </div>
        <div>
          <h2 className="text-xl font-bold text-[#1F2937]">Our Vision</h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B5563] leading-relaxed">
            Neighborhoods where fresh, wholesome food flows swiftly from local kitchens and markets to the tables that need it most—lowering waste and strengthening community resilience.
          </p>
        </div>
      </section>

      <section className="bg-white border border-[#E2E8E4] rounded-2xl p-8 sm:p-10">
        <h2 className="text-2xl font-bold text-[#1F2937]">The food waste problem we address</h2>
        <p className="mt-3 text-sm sm:text-base text-[#4B5563] leading-relaxed max-w-3xl">
          Food waste often occurs during the final few hours of shelf life. Restaurants end dinner service with untouched catering trays, bakeries close with unsold loaves, and grocers rotate out imperfect but nutritious produce. Without rapid matching and clear deadline visibility, charities learn about available food too late.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-8 pt-8 border-t border-[#EEF2EF]">
          <div>
            <h3 className="text-base font-semibold text-[#166534]">Benefits for Donors</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4B5563]">
              <li>Post food details, quantities, photos, and pickup windows in minutes.</li>
              <li>Review incoming receiver organization details before accepting requests.</li>
              <li>Track available, requested, completed, and expired donation counts cleanly.</li>
              <li>Receive feedback reviews after every completed handoff.</li>
            </ul>
          </div>
          <div>
            <h3 className="text-base font-semibold text-[#166534]">Benefits for Receivers</h3>
            <ul className="mt-3 space-y-2.5 text-sm text-[#4B5563]">
              <li>Filter verified listings by category, city, and dietary preference.</li>
              <li>Use AI recommendations to surface urgent, high-fit surplus first.</li>
              <li>Submit exact quantity requests and monitor status updates in one dashboard.</li>
              <li>Rate and review donors after pickups to build neighborhood trust.</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl bg-[#166534] text-white p-8 sm:p-10">
        <div>
          <h2 className="text-2xl font-bold">Join the FoodBridge AI network</h2>
          <p className="mt-2 text-sm text-white/85">
            Register as a donor or receiver organization to start collaborating today.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            to="/register"
            className="px-5 py-2.5 text-sm font-medium text-[#166534] bg-white hover:bg-[#ECFDF5] rounded-lg transition-colors whitespace-nowrap"
          >
            Create Account
          </Link>
          <Link
            to="/explore"
            className="px-5 py-2.5 text-sm font-medium text-white border border-white/35 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
          >
            Explore Donations
          </Link>
        </div>
      </section>
    </div>
  );
}
