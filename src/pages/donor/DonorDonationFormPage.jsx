import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { DONATION_UNITS, FOOD_CATEGORIES, FOOD_TYPES } from '../../config/api.js';
import { donorService, uploadService } from '../../services/donorService.js';
import { publicService } from '../../services/publicService.js';
import { useAuth } from '../../context/AuthContext.jsx';
import FoodImage from '../../components/common/FoodImage.jsx';
import { PageLoader } from '../../components/common/LoadingState.jsx';
import {
  getErrorMessage,
  getFieldErrors,
  toDateTimeLocalValue,
} from '../../utils/formatters.js';

export default function DonorDonationFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();

  const [loading, setLoading] = useState(isEditing);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const defaultDeadline = () => {
    const dt = new Date(Date.now() + 24 * 3600 * 1000);
    return toDateTimeLocalValue(dt.toISOString());
  };

  const [form, setForm] = useState({
    title: '',
    category: 'Fresh Produce',
    description: '',
    quantity: '',
    unit: 'kg',
    foodType: 'Vegetarian',
    imageUrl: '',
    pickupAddress: user?.address || '',
    city: user?.city || '',
    pickupDeadline: defaultDeadline(),
  });

  useEffect(() => {
    if (!isEditing) return;
    let active = true;
    publicService
      .getDonationById(id)
      .then((d) => {
        if (!active || !d) return;
        setForm({
          title: d.title || '',
          category: d.category || 'Fresh Produce',
          description: d.description || '',
          quantity: String(d.quantity ?? ''),
          unit: d.unit || 'kg',
          foodType: d.foodType || 'Vegetarian',
          imageUrl: d.imageUrl || d.image || '',
          pickupAddress: d.pickupAddress || '',
          city: d.city || '',
          pickupDeadline: toDateTimeLocalValue(d.pickupDeadline),
        });
      })
      .catch((err) => {
        toast.error(getErrorMessage(err, 'Could not load donation for editing.'));
        navigate('/donor/donations');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, isEditing, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleImageFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5 MB.');
      return;
    }
    setUploading(true);
    try {
      const url = await uploadService.uploadImage(file);
      if (!url) throw new Error('Server did not return an image URL.');
      setForm((prev) => ({ ...prev, imageUrl: url }));
      toast.success('Image uploaded.');
    } catch (err) {
      toast.error(getErrorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const localErrors = {};
    if (form.title.trim().length < 3) localErrors.title = 'Title must be at least 3 characters.';
    if (form.description.trim().length < 10) localErrors.description = 'Description must be at least 10 characters.';
    if (!Number.isInteger(Number(form.quantity)) || Number(form.quantity) <= 0 || Number(form.quantity) > 10000) {
      localErrors.quantity = 'Enter a whole-number quantity between 1 and 10,000.';
    }
    if (form.pickupAddress.trim().length < 4) localErrors.pickupAddress = 'Pickup address is required.';
    if (form.city.trim().length < 2) localErrors.city = 'City is required.';
    if (!form.pickupDeadline) localErrors.pickupDeadline = 'Pickup deadline is required.';

    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    const payload = {
      title: form.title.trim(),
      category: form.category,
      description: form.description.trim(),
      quantity: Number.parseInt(form.quantity, 10),
      unit: form.unit,
      foodType: form.foodType,
      image: form.imageUrl.trim(),
      pickupAddress: form.pickupAddress.trim(),
      city: form.city.trim(),
      pickupDeadline: new Date(form.pickupDeadline).toISOString(),
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await donorService.updateDonation(id, payload);
        toast.success('Donation updated successfully.');
      } else {
        await donorService.createDonation(payload);
        toast.success('Donation published successfully.');
      }
      navigate('/donor/donations');
    } catch (err) {
      const serverErrs = getFieldErrors(err);
      if (Object.keys(serverErrs).length > 0) setErrors(serverErrs);
      toast.error(getErrorMessage(err, 'Could not save donation.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <PageLoader label="Loading donation..." />;

  const inputClass = (field) =>
    `w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-[#1F2937] focus:outline-none focus:ring-2 focus:ring-[#166534]/20 focus:border-[#166534] ${
      errors[field] ? 'border-red-400' : 'border-[#D4DDD8]'
    }`;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#1F2937]">
          {isEditing ? 'Edit food donation' : 'Create food donation'}
        </h1>
        <p className="mt-1 text-sm text-[#4B5563]">
          Provide clear details so nearby NGOs and charities can arrange timely pickup.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-xl border border-[#E2E8E4] p-6 sm:p-8 space-y-5">
        <div>
          <label htmlFor="don-title" className="block text-sm font-medium text-[#1F2937] mb-1.5">
            Donation Title
          </label>
          <input
            id="don-title"
            name="title"
            type="text"
            value={form.title}
            onChange={handleChange}
            placeholder="e.g. Fresh Sourdough Loaves & Rolls"
            className={inputClass('title')}
          />
          {errors.title && <p className="mt-1 text-xs text-red-700">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="don-category" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Food Category
            </label>
            <select id="don-category" name="category" value={form.category} onChange={handleChange} className={inputClass('category')}>
              {FOOD_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="don-foodType" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Food Type
            </label>
            <select id="don-foodType" name="foodType" value={form.foodType} onChange={handleChange} className={inputClass('foodType')}>
              {FOOD_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="don-description" className="block text-sm font-medium text-[#1F2937] mb-1.5">
            Description
          </label>
          <textarea
            id="don-description"
            name="description"
            rows={4}
            value={form.description}
            onChange={handleChange}
            placeholder="Describe condition, packaging, allergens, and storage instructions..."
            className={inputClass('description')}
          />
          {errors.description && <p className="mt-1 text-xs text-red-700">{errors.description}</p>}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="don-quantity" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Quantity
            </label>
            <input
              id="don-quantity"
              name="quantity"
              type="number"
              min="1"
              step="1"
              value={form.quantity}
              onChange={handleChange}
              placeholder="25"
              className={`${inputClass('quantity')} tabular-nums`}
            />
            {errors.quantity && <p className="mt-1 text-xs text-red-700">{errors.quantity}</p>}
          </div>
          <div>
            <label htmlFor="don-unit" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Unit
            </label>
            <select id="don-unit" name="unit" value={form.unit} onChange={handleChange} className={inputClass('unit')}>
              {DONATION_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="don-deadline" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Pickup Deadline
            </label>
            <input
              id="don-deadline"
              name="pickupDeadline"
              type="datetime-local"
              value={form.pickupDeadline}
              onChange={handleChange}
              className={inputClass('pickupDeadline')}
            />
            {errors.pickupDeadline && <p className="mt-1 text-xs text-red-700">{errors.pickupDeadline}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="don-address" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              Pickup Address
            </label>
            <input
              id="don-address"
              name="pickupAddress"
              type="text"
              value={form.pickupAddress}
              onChange={handleChange}
              placeholder="Loading dock, street address..."
              className={inputClass('pickupAddress')}
            />
            {errors.pickupAddress && <p className="mt-1 text-xs text-red-700">{errors.pickupAddress}</p>}
          </div>
          <div>
            <label htmlFor="don-city" className="block text-sm font-medium text-[#1F2937] mb-1.5">
              City
            </label>
            <input
              id="don-city"
              name="city"
              type="text"
              value={form.city}
              onChange={handleChange}
              placeholder="San Francisco"
              className={inputClass('city')}
            />
            {errors.city && <p className="mt-1 text-xs text-red-700">{errors.city}</p>}
          </div>
        </div>

        {/* Image upload */}
        <div>
          <span className="block text-sm font-medium text-[#1F2937] mb-1.5">Food Image</span>
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <div className="w-full sm:w-44 h-32 rounded-lg overflow-hidden border border-[#E2E8E4] shrink-0 relative">
              <FoodImage
                src={form.imageUrl}
                alt={form.title || 'Donation preview'}
                category={form.category}
                className="w-full h-full"
              />
              {form.imageUrl && (
                <button
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, imageUrl: '' }))}
                  className="absolute top-1.5 right-1.5 p-1 bg-white/90 rounded-md text-gray-700 hover:bg-white shadow-sm"
                  aria-label="Remove uploaded image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="space-y-2.5 flex-1">
              <label className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#166534] bg-[#ECFDF5] hover:bg-[#D1FAE5] rounded-lg cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageFile}
                  disabled={uploading}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-[#6B7280]">
                Upload a JPEG, PNG, WEBP, or GIF photo (max 5 MB) via multipart/form-data.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-[#EEF2EF] flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/donor/donations')}
            className="px-4 py-2.5 text-sm font-medium text-[#4B5563] hover:text-[#1F2937] bg-white border border-[#D4DDD8] rounded-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || uploading}
            className="px-6 py-2.5 text-sm font-medium text-white bg-[#166534] hover:bg-[#14532D] rounded-lg transition-colors disabled:opacity-60"
          >
            {submitting
              ? isEditing
                ? 'Saving changes...'
                : 'Publishing...'
              : isEditing
              ? 'Save Changes'
              : 'Publish Donation'}
          </button>
        </div>
      </form>
    </div>
  );
}
