import { useState } from 'react';
import { Utensils, Milk, Coffee, Package, Croissant, Carrot } from 'lucide-react';
import { resolveImageUrl } from '../../utils/formatters.js';

function getCategoryIcon(category) {
  switch (category) {
    case 'Fresh Produce':
      return Carrot;
    case 'Bakery':
      return Croissant;
    case 'Prepared Meals':
      return Utensils;
    case 'Dry Goods':
      return Package;
    case 'Dairy':
      return Milk;
    case 'Beverages':
      return Coffee;
    default:
      return Package;
  }
}

function getCategorySurface(category) {
  switch (category) {
    case 'Fresh Produce':
      return 'from-[#ECFDF5] via-[#E4F4EB] to-[#D1FAE5] text-[#166534]';
    case 'Bakery':
      return 'from-[#FAF6F0] via-[#F3ECE0] to-[#EAE0D0] text-[#6B4F2C]';
    case 'Prepared Meals':
      return 'from-[#F1F7F4] via-[#E5EFEA] to-[#D7E6DF] text-[#166534]';
    case 'Dry Goods':
      return 'from-[#F5F4F0] via-[#EBE8E1] to-[#E1DDD4] text-[#4B5563]';
    case 'Dairy':
      return 'from-[#F0F7F9] via-[#E3EFF3] to-[#D6E7EE] text-[#285E6B]';
    case 'Beverages':
      return 'from-[#F4F8F2] via-[#E7F0E3] to-[#D9E7D3] text-[#1F5A38]';
    default:
      return 'from-[#ECFDF5] to-[#E2ECE7] text-[#166534]';
  }
}

export default function FoodImage({ src, alt, category = '', className = 'w-full h-48' }) {
  const [failed, setFailed] = useState(false);
  const resolved = resolveImageUrl(src);
  const Icon = getCategoryIcon(category);
  const surface = getCategorySurface(category);

  if (!resolved || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center gap-2 bg-gradient-to-br ${surface} overflow-hidden ${className}`}
        role="img"
        aria-label={alt || category || 'Food donation'}
      >
        <Icon className="w-8 h-8 opacity-75" strokeWidth={1.6} />
        <span className="text-xs font-medium tracking-tight opacity-85 px-4 text-center line-clamp-1">
          {category || 'Food Donation'}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt || category || 'Food donation'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
      loading="lazy"
    />
  );
}
