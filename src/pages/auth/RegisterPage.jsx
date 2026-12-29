
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  DONOR_ACCOUNT_TYPES,
  RECEIVER_ACCOUNT_TYPES,
  getDashboardPath,
} from '../../config/api.js';
import { getErrorMessage, getFieldErrors } from '../../utils/formatters.js';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const initialRole =
    location.state?.defaultRole === 'receiver' ? 'receiver' : 'donor';

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: initialRole,
    organizationName: '',
    accountType: initialRole === 'donor' ? 'restaurant' : 'ngo',
    address: '',
    city: '',
  });

  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const accountTypes =
    form.role === 'donor'
      ? DONOR_ACCOUNT_TYPES
      : RECEIVER_ACCOUNT_TYPES;

  const handleRoleChange = (role) => {
    setForm((prev) => ({
      ...prev,
      role,
      accountType: role === 'donor' ? 'restaurant' : 'ngo',
    }));
    setErrors({});
    setFormError('');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = 'Full name is required.';
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Valid email is required.';
    }

    if (form.password.length < 8) {
      nextErrors.password = 'Password must be at least 8 characters.';
    }

    if (form.phone.trim().length < 7) {
      nextErrors.phone = 'Valid phone number is required.';
    }

    if (form.address.trim().length < 4) {
      nextErrors.address = 'Address is required.';
    }

    if (form.city.trim().length < 2) {
      nextErrors.city = 'City is required.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);

    try {
      const user = await register({
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        organizationName: form.organizationName.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
      });

      toast.success('Account created successfully.');

      navigate(getDashboardPath(user?.role), {
        replace: true,
      });
    } catch (err) {
      const fieldErrs = getFieldErrors(err);

      if (Object.keys(fieldErrs).length > 0) {
        setErrors(fieldErrs);
      }

      setFormError(
        getErrorMessage(err, 'Unable to complete registration.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534] ${
      errors[field] ? 'border-red-400' : 'border-[#D4DDD8]'
    }`;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 sm:py-16">
      <div className="bg-white rounded-2xl border border-[#E2E8E4] p-7 sm:p-9">

        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          Create your FoodBridge AI account
        </h1>

        <p className="mt-2 text-sm text-[#4B5563]">
          Register as a food donor or community receiver organization.
        </p>

        {/* Role Selector */}
        <div
          className="mt-6 grid grid-cols-2 gap-1.5 p-1 bg-[#F1F5F3] rounded-lg"
          role="radiogroup"
          aria-label="Account role"
        >
          {[
            { value: 'donor', label: 'Donor Account' },
            { value: 'receiver', label: 'Receiver Account' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleRoleChange(opt.value)}
              aria-pressed={form.role === opt.value}
              className={`py-2.5 px-3 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                form.role === opt.value
                  ? 'bg-white text-[#166534] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#1F2937]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {formError && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {formError}
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-6 space-y-4"
        >
          {/* Name and Email */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label
                htmlFor="reg-name"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Full Name
              </label>

              <input
                id="reg-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                autoComplete="name"
                className={inputClass('name')}
              />

              {errors.name && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-email"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Email Address
              </label>

              <input
                id="reg-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@organization.org"
                autoComplete="email"
                className={inputClass('email')}
              />

              {errors.email && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          {/* Password and Phone */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Password
              </label>

              <div className="relative">
                <input
                  id="reg-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={handleChange}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                  className={`${inputClass('password')} pr-11`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-[#166534] transition-colors"
                  aria-label={
                    showPassword ? 'Hide password' : 'Show password'
                  }
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                      <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c5 0 9 7 9 7a13.16 13.16 0 0 1-3.15 3.94" />
                      <path d="M6.61 6.61C3.42 8.5 2 12 2 12s4 7 10 7a10.9 10.9 0 0 0 4.39-.93" />
                      <path d="m2 2 20 20" />
                    </svg>
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  )}
                </button>
              </div>

              {errors.password && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.password}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-phone"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Phone Number
              </label>

              <input
                id="reg-phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="+1 (555) 123-4567"
                autoComplete="tel"
                className={inputClass('phone')}
              />

              {errors.phone && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.phone}
                </p>
              )}
            </div>
          </div>

          {/* Organization and Account Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label
                htmlFor="reg-org"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Organization Name
              </label>

              <input
                id="reg-org"
                name="organizationName"
                type="text"
                value={form.organizationName}
                onChange={handleChange}
                placeholder={
                  form.role === 'donor'
                    ? 'e.g. Corner Bakery'
                    : 'e.g. Hope Kitchen NGO'
                }
                className={inputClass('organizationName')}
              />
            </div>

            <div>
              <label
                htmlFor="reg-type"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Account Type
              </label>

              <select
                id="reg-type"
                name="accountType"
                value={form.accountType}
                onChange={handleChange}
                className={inputClass('accountType')}
              >
                {accountTypes.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Address and City */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

            <div>
              <label
                htmlFor="reg-address"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                Street Address
              </label>

              <input
                id="reg-address"
                name="address"
                type="text"
                value={form.address}
                onChange={handleChange}
                placeholder="123 Main Street"
                autoComplete="street-address"
                className={inputClass('address')}
              />

              {errors.address && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.address}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="reg-city"
                className="block text-sm font-medium text-[#1F2937] mb-1.5"
              >
                City
              </label>

              <input
                id="reg-city"
                name="city"
                type="text"
                value={form.city}
                onChange={handleChange}
                placeholder="San Francisco"
                autoComplete="address-level2"
                className={inputClass('city')}
              />

              {errors.city && (
                <p className="mt-1 text-xs text-red-700">
                  {errors.city}
                </p>
              )}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 mt-2 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {submitting
              ? 'Creating account...'
              : `Create ${form.role === 'donor' ? 'Donor' : 'Receiver'} Account`}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#4B5563]">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-[#166534] hover:underline"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}
