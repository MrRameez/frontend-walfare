export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

export const FOOD_CATEGORIES = [
  'Fresh Produce',
  'Bakery',
  'Prepared Meals',
  'Dry Goods',
  'Dairy',
  'Beverages',
];

export const FOOD_TYPES = [
  'Vegan',
  'Vegetarian',
  'Halal',
  'Kosher',
  'Gluten-Free',
  'Standard',
];

export const DONATION_UNITS = [
  'kg',
  'meals',
  'loaves',
  'items',
  'boxes',
  'bottles',
  'liters',
];

export const DONOR_ACCOUNT_TYPES = [
  { value: 'restaurant', label: 'Restaurant / Cafe' },
  { value: 'grocery', label: 'Grocery / Market' },
  { value: 'organization', label: 'Food Business / Caterer' },
  { value: 'individual', label: 'Individual Donor' },
];

export const RECEIVER_ACCOUNT_TYPES = [
  { value: 'ngo', label: 'NGO / Non-Profit' },
  { value: 'charity', label: 'Charity / Food Bank' },
  { value: 'shelter', label: 'Community Shelter' },
  { value: 'individual', label: 'Community Representative' },
];

export const MEDIA_ASSETS = {
  hero: '/src/assets/images/hero_foodbridge_1798152433958.jpg',
  aboutCommunity: '/src/assets/images/about_community_1798152435909.jpg',
  categories: {
    'Fresh Produce': '/src/assets/images/category_produce_1798152430985.jpg',
    Bakery: '/src/assets/images/category_bakery_1798152432341.jpg',
    'Prepared Meals': '/src/assets/images/category_meals_1798152434925.jpg',
    'Dry Goods': '/src/assets/images/category_drygoods_1798152435640.jpg',
  },
};

export function getDashboardPath(role) {
  if (role === 'admin') return '/admin';
  if (role === 'donor') return '/donor';
  if (role === 'receiver') return '/receiver';
  return '/';
}
