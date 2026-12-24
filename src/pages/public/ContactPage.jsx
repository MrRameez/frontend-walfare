import ContactForm from '../../components/forms/ContactForm.jsx';

export default function ContactPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
        <div className="lg:col-span-5">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#1F2937]">
            Contact FoodBridge AI
          </h1>
          <p className="mt-4 text-base text-[#4B5563] leading-relaxed">
            Have a question about donating surplus food, registering your nonprofit, or coordinating local community pickups? Send us a note and our operations team will reply.
          </p>

          <div className="mt-8 pt-6 border-t border-[#E2E8E4] space-y-4 text-sm text-[#4B5563]">
            <div>
              <p className="font-semibold text-[#1F2937]">Onboarding & Support</p>
              <p className="mt-0.5">support@foodbridge.ai</p>
            </div>
            <div>
              <p className="font-semibold text-[#1F2937]">Response window</p>
              <p className="mt-0.5">Monday – Friday, within 1 business day</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8E4] rounded-2xl p-6 sm:p-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
