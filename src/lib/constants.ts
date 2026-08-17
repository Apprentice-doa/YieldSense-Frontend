import type { CropType } from '@/types/weather';

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || 'YieldSense';
export const DEV_OTP = process.env.NEXT_PUBLIC_DEV_OTP || '123456';
export const IS_DEV = process.env.NODE_ENV === 'development';

export const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

/** African countries first, then the rest — the primary user is on this continent. */
export const AFRICAN_COUNTRIES = [
  'Kenya', 'Nigeria', 'Ghana', 'Rwanda', 'Uganda', 'Tanzania', 'Ethiopia',
  'Senegal', 'Mali', 'Burkina Faso', 'Côte d’Ivoire', 'Cameroon', 'Zambia',
  'Zimbabwe', 'Malawi', 'Mozambique', 'South Africa', 'Botswana', 'Namibia',
  'Benin', 'Togo', 'Niger', 'Chad', 'Sudan', 'South Sudan', 'Somalia',
  'Burundi', 'DR Congo', 'Republic of Congo', 'Gabon', 'Guinea', 'Sierra Leone',
  'Liberia', 'Gambia', 'Guinea-Bissau', 'Madagascar', 'Lesotho', 'Eswatini',
  'Angola', 'Egypt', 'Morocco', 'Algeria', 'Tunisia', 'Libya', 'Mauritania',
] as const;

export const OTHER_COUNTRIES = [
  'India', 'Brazil', 'Indonesia', 'United States', 'United Kingdom', 'Other',
] as const;

export const COUNTRIES = [...AFRICAN_COUNTRIES, ...OTHER_COUNTRIES];

/** Dial codes, African first. */
export const DIAL_CODES: Array<{ code: string; country: string; flag: string }> = [
  { code: '+254', country: 'Kenya', flag: '\u{1F1F0}\u{1F1EA}' },
  { code: '+234', country: 'Nigeria', flag: '\u{1F1F3}\u{1F1EC}' },
  { code: '+233', country: 'Ghana', flag: '\u{1F1EC}\u{1F1ED}' },
  { code: '+250', country: 'Rwanda', flag: '\u{1F1F7}\u{1F1FC}' },
  { code: '+256', country: 'Uganda', flag: '\u{1F1FA}\u{1F1EC}' },
  { code: '+255', country: 'Tanzania', flag: '\u{1F1F9}\u{1F1FF}' },
  { code: '+251', country: 'Ethiopia', flag: '\u{1F1EA}\u{1F1F9}' },
  { code: '+221', country: 'Senegal', flag: '\u{1F1F8}\u{1F1F3}' },
  { code: '+223', country: 'Mali', flag: '\u{1F1F2}\u{1F1F1}' },
  { code: '+226', country: 'Burkina Faso', flag: '\u{1F1E7}\u{1F1EB}' },
  { code: '+225', country: 'Côte d’Ivoire', flag: '\u{1F1E8}\u{1F1EE}' },
  { code: '+237', country: 'Cameroon', flag: '\u{1F1E8}\u{1F1F2}' },
  { code: '+260', country: 'Zambia', flag: '\u{1F1FF}\u{1F1F2}' },
  { code: '+263', country: 'Zimbabwe', flag: '\u{1F1FF}\u{1F1FC}' },
  { code: '+265', country: 'Malawi', flag: '\u{1F1F2}\u{1F1FC}' },
  { code: '+258', country: 'Mozambique', flag: '\u{1F1F2}\u{1F1FF}' },
  { code: '+27', country: 'South Africa', flag: '\u{1F1FF}\u{1F1E6}' },
  { code: '+229', country: 'Benin', flag: '\u{1F1E7}\u{1F1EF}' },
  { code: '+228', country: 'Togo', flag: '\u{1F1F9}\u{1F1EC}' },
  { code: '+227', country: 'Niger', flag: '\u{1F1F3}\u{1F1EA}' },
  { code: '+20', country: 'Egypt', flag: '\u{1F1EA}\u{1F1EC}' },
  { code: '+212', country: 'Morocco', flag: '\u{1F1F2}\u{1F1E6}' },
  { code: '+1', country: 'United States', flag: '\u{1F1FA}\u{1F1F8}' },
  { code: '+44', country: 'United Kingdom', flag: '\u{1F1EC}\u{1F1E7}' },
  { code: '+91', country: 'India', flag: '\u{1F1EE}\u{1F1F3}' },
];

export interface CropOption {
  name: string;
  icon: string;
  type: CropType;
}

/** Staple crops of sub-Saharan smallholder agriculture, listed first. */
export const CROP_OPTIONS: CropOption[] = [
  { name: 'Maize', icon: '\u{1F33D}', type: 'maize' },
  { name: 'Sorghum', icon: '\u{1F33E}', type: 'sorghum' },
  { name: 'Millet', icon: '\u{1F33E}', type: 'millet' },
  { name: 'Cassava', icon: '\u{1F360}', type: 'cassava' },
  { name: 'Yam', icon: '\u{1F360}', type: 'cassava' },
  { name: 'Sweet Potato', icon: '\u{1F360}', type: 'cassava' },
  { name: 'Rice', icon: '\u{1F33E}', type: 'rice' },
  { name: 'Beans', icon: '\u{1FAD8}', type: 'beans' },
  { name: 'Cowpea', icon: '\u{1FAD8}', type: 'beans' },
  { name: 'Groundnut', icon: '\u{1F95C}', type: 'beans' },
  { name: 'Teff', icon: '\u{1F33E}', type: 'millet' },
  { name: 'Banana / Plantain', icon: '\u{1F34C}', type: 'generic' },
  { name: 'Coffee', icon: '☕', type: 'generic' },
  { name: 'Tea', icon: '\u{1F375}', type: 'generic' },
  { name: 'Cocoa', icon: '\u{1F36B}', type: 'generic' },
  { name: 'Cotton', icon: '\u{1F9F5}', type: 'generic' },
  { name: 'Sugarcane', icon: '\u{1F33F}', type: 'generic' },
  { name: 'Tomato', icon: '\u{1F345}', type: 'generic' },
  { name: 'Onion', icon: '\u{1F9C5}', type: 'generic' },
  { name: 'Soybean', icon: '\u{1FAD8}', type: 'beans' },
];

export function cropIcon(cropName: string): string {
  const match = CROP_OPTIONS.find(
    (c) => c.name.toLowerCase() === cropName?.toLowerCase(),
  );
  return match?.icon ?? '\u{1F331}';
}

export function cropTypeOf(cropName: string): CropType {
  const match = CROP_OPTIONS.find(
    (c) => c.name.toLowerCase() === cropName?.toLowerCase(),
  );
  return match?.type ?? 'generic';
}

/** One hectare in acres — used by the farm-size unit toggle. */
export const ACRES_PER_HECTARE = 2.47105;

export const SUGGESTED_PROMPTS = [
  "What's my yield forecast this season?",
  'When should I plant my maize?',
  'What are current market prices?',
  'How do I protect my crops from drought?',
];
