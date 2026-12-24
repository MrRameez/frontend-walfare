import { useState } from 'react';
import toast from 'react-hot-toast';
import { publicService } from '../../services/publicService.js';
import { getErrorMessage, getFieldErrors } from '../../utils/formatters.js';

export default function ContactForm({ compact = false }) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const localErrors = {};
    if (form.name.trim().length < 2) localErrors.name = 'Please enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) localErrors.email = 'Enter a valid email address.';
    if (form.subject.trim().length < 3) localErrors.subject = 'Please add a subject.';
    if (form.message.trim().length < 10) localErrors.message = 'Message should be at least 10 characters.';

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setSubmitting(true);
    setSubmittedMsg('');
    try {
      const res = await publicService.submitContact({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      const msg = res?.message || 'Your message has been sent.';
      setSubmittedMsg(msg);
      toast.success(msg);
      setForm({ name: '', email: '', subject: '', message: '' });
      setErrors({});
    } catch (err) {
      const serverFieldErrors = getFieldErrors(err);
      if (Object.keys(serverFieldErrors).length > 0) setErrors(serverFieldErrors);
      toast.error(getErrorMessage(err, 'Could not submit your message.'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[#1F2937] bg-white transition-colors focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534] ${
      errors[field] ? 'border-red-400' : 'border-[#D4DDD8]'
    }`;

  return (
    <form onSubmit={handleSubmit} noValidate className={compact ? 'space-y-4' : 'space-y-5'}>
      {submittedMsg && (
        <div className="rounded-lg border border-[#10B981]/30 bg-[#ECFDF5] px-4 py-3 text-sm text-[#166534]">
          {submittedMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="contact-name" className="block text-sm font-medium text-[#1F2937] mb-1.5">
            Full Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className={inputClass('name')}
          />
          {errors.name && <p className="mt-1 text-xs text-red-700">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="contact-email" className="block text-sm font-medium text-[#1F2937] mb-1.5">
            Email Address
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@organization.org"
            className={inputClass('email')}
          />
          {errors.email && <p className="mt-1 text-xs text-red-700">{errors.email}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="block text-sm font-medium text-[#1F2937] mb-1.5">
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          value={form.subject}
          onChange={handleChange}
          placeholder="Partnership, onboarding, or general inquiry"
          className={inputClass('subject')}
        />
        {errors.subject && <p className="mt-1 text-xs text-red-700">{errors.subject}</p>}
      </div>

      <div>
        <label htmlFor="contact-message" className="block text-sm font-medium text-[#1F2937] mb-1.5">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={compact ? 4 : 5}
          value={form.message}
          onChange={handleChange}
          placeholder="Tell us about your food donation or community distribution needs..."
          className={inputClass('message')}
        />
        {errors.message && <p className="mt-1 text-xs text-red-700">{errors.message}</p>}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="px-6 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
      >
        {submitting ? 'Sending message...' : 'Send Message'}
      </button>
    </form>
  );
}
