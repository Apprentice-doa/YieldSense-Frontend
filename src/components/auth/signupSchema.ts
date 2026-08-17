import { z } from 'zod';
import { MONTHS } from '@/lib/constants';

const monthValues = MONTHS as readonly string[];

export const cropProfileSchema = z.object({
  crop_type: z.string().min(1, 'Choose a crop'),
  planting_month: z
    .string()
    .min(1, 'Choose a planting month')
    .refine((m) => monthValues.includes(m), 'Choose a valid month'),
  harvest_month: z
    .string()
    .min(1, 'Choose a harvest month')
    .refine((m) => monthValues.includes(m), 'Choose a valid month'),
  average_yield_tons: z
    .number({ invalid_type_error: 'Enter a number' })
    .min(0.01, 'Enter your typical yield')
    .max(10_000, 'That looks too high'),
});

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, 'Enter your full name').max(120),
    farm_country: z.string().min(1, 'Select your country'),
    farm_state_region: z.string().trim().min(2, 'Enter your region or state').max(120),
    dial_code: z.string().min(2, 'Select a country code'),
    phone_local: z
      .string()
      .trim()
      .min(6, 'Enter your phone number')
      .regex(/^[0-9\s-]+$/, 'Digits only'),
    email_address: z.string().trim().email('Enter a valid email address'),
    area_value: z
      .number({ invalid_type_error: 'Enter your farm size' })
      .min(0.01, 'Enter your farm size')
      .max(100_000, 'That looks too large'),
    area_unit: z.enum(['ha', 'acres']),
    crop_profiles: z.array(cropProfileSchema).min(1, 'Add at least one crop'),
    password: z.string().min(8, 'Use at least 8 characters').max(128),
    confirm_password: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Passwords do not match',
    path: ['confirm_password'],
  });

export type SignupFormValues = z.infer<typeof signupSchema>;

/** Fields validated before each step advance. */
export const STEP_FIELDS: Array<Array<keyof SignupFormValues>> = [
  ['name', 'farm_country', 'farm_state_region', 'dial_code', 'phone_local', 'email_address'],
  ['area_value', 'area_unit'],
  ['crop_profiles'],
  ['password', 'confirm_password'],
];

export const STEP_LABELS = ['Personal Info', 'Farm Details', 'Crop Profiles', 'Password'];
