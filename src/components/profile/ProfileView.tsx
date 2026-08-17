'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, Plus, Save, Trash2 } from 'lucide-react';

import TopBar from '@/components/layout/TopBar';
import SaveConfirmation from './SaveConfirmation';
import ConfirmDialog from '@/components/ui/ConfirmDialog';
import SearchableSelect, { type SelectOption } from '@/components/ui/SearchableSelect';
import CropCalendarWheel from '@/components/crops/CropCalendarWheel';
import FarmSizeVisualiser from '@/components/auth/FarmSizeVisualiser';
import FarmerAvatar from '@/components/ui/FarmerAvatar';
import AfricanPatternBorder from '@/components/ui/AfricanPatternBorder';
import Alert from '@/components/ui/Alert';
import LoadingHarvest from '@/components/ui/LoadingHarvest';

import { useAuth } from '@/hooks/useAuth';
import { useMobileNav } from '@/components/layout/mobileNavContext';
import { deleteFarmer, updateFarmer, apiErrorMessage } from '@/lib/auth';
import { cropProfileSchema } from '@/components/auth/signupSchema';
import {
  AFRICAN_COUNTRIES,
  COUNTRIES,
  CROP_OPTIONS,
  MONTHS,
  cropIcon,
} from '@/lib/constants';
import { cn } from '@/lib/utils';

const spring = { type: 'spring' as const, stiffness: 100, damping: 15 };

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name').max(120),
  farm_country: z.string().min(1, 'Select your country'),
  farm_state_region: z.string().trim().min(2, 'Enter your region or state').max(120),
  phone_number: z.string().trim().min(7, 'Enter your phone number'),
  email_address: z.string().trim().email('Enter a valid email address'),
  area_of_farmland: z
    .number({ invalid_type_error: 'Enter your farm size' })
    .min(0.01, 'Enter your farm size')
    .max(100_000, 'That looks too large'),
  crop_profiles: z.array(cropProfileSchema).min(1, 'Keep at least one crop'),
});

type ProfileValues = z.infer<typeof profileSchema>;

export default function ProfileView() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const { farmer, farmerId, refreshProfile } = useAuth();
  const { openMobileNav } = useMobileNav();

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTyped, setDeleteTyped] = useState('');
  const [deleting, setDeleting] = useState(false);

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      farm_country: '',
      farm_state_region: '',
      phone_number: '',
      email_address: '',
      area_of_farmland: 1,
      crop_profiles: [],
    },
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isDirty },
  } = form;

  const crops = useFieldArray({ control, name: 'crop_profiles' });

  // Populate the form once the farmer profile arrives from the store/API.
  useEffect(() => {
    if (!farmer) return;
    reset({
      name: farmer.name ?? '',
      farm_country: farmer.farm_country ?? '',
      farm_state_region: farmer.farm_state_region ?? '',
      phone_number: farmer.phone_number ?? '',
      email_address: farmer.email_address ?? '',
      area_of_farmland: farmer.area_of_farmland ?? 1,
      crop_profiles: (farmer.crop_profiles ?? []).map((c) => ({
        crop_type: c.crop_type,
        planting_month: c.planting_month,
        harvest_month: c.harvest_month,
        average_yield_tons: c.average_yield_tons,
      })),
    });
  }, [farmer, reset]);

  const countryOptions = useMemo<SelectOption[]>(
    () =>
      COUNTRIES.map((c) => ({
        value: c,
        label: c,
        group: (AFRICAN_COUNTRIES as readonly string[]).includes(c) ? 'Africa' : 'Elsewhere',
      })),
    [],
  );
  const cropOptions = useMemo<SelectOption[]>(
    () => CROP_OPTIONS.map((c) => ({ value: c.name, label: c.name, icon: c.icon })),
    [],
  );
  const monthOptions = useMemo<SelectOption[]>(
    () => MONTHS.map((m) => ({ value: m, label: m })),
    [],
  );

  const watchedCrops = watch('crop_profiles');
  const area = watch('area_of_farmland');

  const onSubmit = async (values: ProfileValues) => {
    if (!farmerId) return;
    setError(null);
    setSaving(true);
    try {
      await updateFarmer(farmerId, values);
      await refreshProfile();
      setSaved(true);
      setTimeout(() => setSaved(false), 3200);
    } catch (err) {
      setError(apiErrorMessage(err, 'We could not save your changes.'));
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!farmerId) return;
    setDeleting(true);
    try {
      await deleteFarmer(farmerId);
      router.push('/');
    } catch (err) {
      setError(apiErrorMessage(err, 'We could not delete your account.'));
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (!farmer) {
    return (
      <>
        <TopBar onOpenMobileNav={openMobileNav} title="Profile" subtitle="Loading your details…" />
        <LoadingHarvest message="Loading your profile…" />
      </>
    );
  }

  return (
    <>
      <TopBar
        onOpenMobileNav={openMobileNav}
        title="Profile & settings"
        subtitle="Keep your farm details current so forecasts stay accurate"
      />

      <form
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="mx-auto w-full max-w-4xl px-4 py-6 sm:px-6 lg:px-8"
      >
        <Alert tone="error" message={error} className="mb-5" />

        {/* Identity header. */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="card overflow-hidden"
        >
          <AfricanPatternBorder variant="kente" height={4} />
          <div className="flex flex-wrap items-center gap-4 p-5">
            <FarmerAvatar name={farmer.name} size="lg" active />
            <div className="min-w-0 flex-1">
              <h2 className="truncate font-heading text-xl font-extrabold text-ink">
                {farmer.name}
              </h2>
              <p className="truncate text-sm text-ink-muted">
                {[farmer.farm_state_region, farmer.farm_country].filter(Boolean).join(', ')}
              </p>
            </div>
            <div className="flex gap-6 text-center">
              <div>
                <p className="font-mono text-xl font-bold text-savanna">
                  {farmer.crop_profiles?.length ?? 0}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Crops
                </p>
              </div>
              <div>
                <p className="font-mono text-xl font-bold text-harvest-dark">
                  {farmer.area_of_farmland?.toFixed(1) ?? '—'}
                </p>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-muted">
                  Hectares
                </p>
              </div>
            </div>
          </div>
        </motion.section>

        {/* Personal details. */}
        <Section title="Your details" delay={0.06}>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Full name" error={errors.name?.message} htmlFor="p-name">
              <input id="p-name" className={cn('input', errors.name && 'border-soil')} {...register('name')} />
            </Field>

            <Field label="Email address" error={errors.email_address?.message} htmlFor="p-email">
              <input
                id="p-email"
                type="email"
                className={cn('input', errors.email_address && 'border-soil')}
                {...register('email_address')}
              />
            </Field>

            <Field label="Phone number" error={errors.phone_number?.message} htmlFor="p-phone">
              <input
                id="p-phone"
                type="tel"
                placeholder="+254700000000"
                className={cn('input', errors.phone_number && 'border-soil')}
                {...register('phone_number')}
              />
            </Field>

            <Field label="Country" error={errors.farm_country?.message}>
              <Controller
                control={control}
                name="farm_country"
                render={({ field }) => (
                  <SearchableSelect
                    options={countryOptions}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder="Select country"
                    searchPlaceholder="Search countries"
                    invalid={Boolean(errors.farm_country)}
                    aria-label="Country"
                  />
                )}
              />
            </Field>

            <Field
              label="Region / State"
              error={errors.farm_state_region?.message}
              htmlFor="p-region"
            >
              <input
                id="p-region"
                className={cn('input', errors.farm_state_region && 'border-soil')}
                {...register('farm_state_region')}
              />
            </Field>

            <Field
              label="Farm area (hectares)"
              error={errors.area_of_farmland?.message}
              htmlFor="p-area"
            >
              <input
                id="p-area"
                type="number"
                step="0.01"
                min="0"
                inputMode="decimal"
                className={cn('input', errors.area_of_farmland && 'border-soil')}
                {...register('area_of_farmland', { valueAsNumber: true })}
              />
            </Field>
          </div>

          <div className="mt-5">
            <FarmSizeVisualiser value={area || 0} unit="ha" />
          </div>
        </Section>

        {/* Crop management. */}
        <Section title="Crop profiles" delay={0.12}>
          {typeof errors.crop_profiles?.message === 'string' && (
            <Alert tone="error" message={errors.crop_profiles.message} className="mb-4" />
          )}

          <div className="space-y-4">
            {crops.fields.map((item, index) => {
              const cropErrors = errors.crop_profiles?.[index];
              const cropName = watchedCrops?.[index]?.crop_type;
              return (
                <motion.div
                  key={item.id}
                  initial={reduce ? false : { opacity: 0, y: 12, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={spring}
                  className="rounded-xl border border-ink/8 bg-mist/25 p-4"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <p className="font-heading text-sm font-bold text-ink">
                      <span aria-hidden="true">{cropIcon(cropName)}</span> Crop {index + 1}
                    </p>
                    {crops.fields.length > 1 && (
                      <button
                        type="button"
                        onClick={() => crops.remove(index)}
                        aria-label={`Remove crop ${index + 1}`}
                        className="grid h-8 w-8 place-items-center rounded-lg text-ink-muted transition-colors hover:bg-soil/10 hover:text-soil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
                    <div className="space-y-4">
                      <Field label="Crop type" error={cropErrors?.crop_type?.message}>
                        <Controller
                          control={control}
                          name={`crop_profiles.${index}.crop_type`}
                          render={({ field }) => (
                            <SearchableSelect
                              options={cropOptions}
                              value={field.value}
                              onChange={field.onChange}
                              placeholder="Select crop"
                              searchPlaceholder="Search crops"
                              invalid={Boolean(cropErrors?.crop_type)}
                              aria-label={`Crop type for crop ${index + 1}`}
                            />
                          )}
                        />
                      </Field>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <Field label="Planting" error={cropErrors?.planting_month?.message}>
                          <Controller
                            control={control}
                            name={`crop_profiles.${index}.planting_month`}
                            render={({ field }) => (
                              <SearchableSelect
                                options={monthOptions}
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Month"
                                invalid={Boolean(cropErrors?.planting_month)}
                                aria-label={`Planting month for crop ${index + 1}`}
                              />
                            )}
                          />
                        </Field>

                        <Field label="Harvest" error={cropErrors?.harvest_month?.message}>
                          <Controller
                            control={control}
                            name={`crop_profiles.${index}.harvest_month`}
                            render={({ field }) => (
                              <SearchableSelect
                                options={monthOptions}
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Month"
                                invalid={Boolean(cropErrors?.harvest_month)}
                                aria-label={`Harvest month for crop ${index + 1}`}
                              />
                            )}
                          />
                        </Field>

                        <Field label="Avg yield (t)" error={cropErrors?.average_yield_tons?.message}>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            inputMode="decimal"
                            aria-label={`Average yield in tonnes for crop ${index + 1}`}
                            className={cn('input', cropErrors?.average_yield_tons && 'border-soil')}
                            {...register(`crop_profiles.${index}.average_yield_tons`, {
                              valueAsNumber: true,
                            })}
                          />
                        </Field>
                      </div>
                    </div>

                    <div className="flex justify-center lg:w-[186px]">
                      <CropCalendarWheel
                        size={172}
                        icon={cropIcon(cropName)}
                        plantingMonth={watchedCrops?.[index]?.planting_month}
                        harvestMonth={watchedCrops?.[index]?.harvest_month}
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() =>
              crops.append({
                crop_type: '',
                planting_month: '',
                harvest_month: '',
                average_yield_tons: 1,
              })
            }
            className="group mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2
                       border-dashed border-savanna/30 py-3.5 font-heading text-sm font-semibold
                       text-savanna transition-colors hover:border-savanna/60 hover:bg-savanna/5"
          >
            <motion.span
              className="grid h-6 w-6 place-items-center rounded-full bg-savanna/12"
              whileHover={reduce ? undefined : { scale: 1.15, rotate: 90 }}
              transition={spring}
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </motion.span>
            Add another crop
          </button>
        </Section>

        {/* Save bar. */}
        <div className="sticky bottom-4 z-20 mt-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/8 bg-white/92 px-4 py-3 shadow-lift backdrop-blur">
            <p className="text-xs text-ink-muted">
              {isDirty ? 'You have unsaved changes.' : 'Everything is saved.'}
            </p>
            <button type="submit" disabled={saving || !isDirty} className="btn-primary px-5 py-2.5 text-sm">
              {saving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" aria-hidden="true" />
                  Save changes
                </>
              )}
            </button>
          </div>
        </div>

        {/* Danger zone. */}
        <motion.section
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...spring, delay: 0.18 }}
          className="mt-8 mb-10 rounded-2xl border border-soil/25 bg-soil/4 p-5"
        >
          <h2 className="font-heading text-lg font-bold text-soil">Danger zone</h2>
          <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-ink/65">
            Deleting your account removes your farm details, crop profiles and every conversation
            with your advisor. This cannot be undone.
          </p>
          <button
            type="button"
            onClick={() => {
              setDeleteTyped('');
              setDeleteOpen(true);
            }}
            className="btn mt-4 border border-soil/40 bg-white px-4 py-2.5 text-sm text-soil hover:bg-soil hover:text-white"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Delete my account
          </button>
        </motion.section>
      </form>

      <SaveConfirmation show={saved} />

      <ConfirmDialog
        open={deleteOpen}
        title="Delete your account?"
        body="Your farm profile, crops and conversation history will be permanently removed."
        confirmLabel="Delete permanently"
        requireTyping="DELETE"
        typedValue={deleteTyped}
        onTypedChange={setDeleteTyped}
        busy={deleting}
        onConfirm={onDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </>
  );
}

/* --------------------------------- helpers -------------------------------- */

function Section({
  title,
  delay = 0,
  children,
}: {
  title: string;
  delay?: number;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...spring, delay }}
      className="card mt-5 p-5"
    >
      <h2 className="mb-5 font-heading text-lg font-bold text-ink">{title}</h2>
      {children}
    </motion.section>
  );
}

function Field({
  label,
  error,
  htmlFor,
  children,
}: {
  label: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error && (
        <p role="alert" className="mt-1.5 text-[12px] font-medium text-soil">
          {error}
        </p>
      )}
    </div>
  );
}
