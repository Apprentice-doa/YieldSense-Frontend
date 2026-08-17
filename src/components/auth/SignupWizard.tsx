'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFieldArray, useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Loader2, Plus, Trash2 } from 'lucide-react';

import StepProgress from './StepProgress';
import FarmSizeVisualiser from './FarmSizeVisualiser';
import PasswordStrength from './PasswordStrength';
import CropCalendarWheel from '@/components/crops/CropCalendarWheel';
import SearchableSelect, { type SelectOption } from '@/components/ui/SearchableSelect';
import PasswordField from '@/components/ui/PasswordField';
import Alert from '@/components/ui/Alert';
import Logo from '@/components/ui/Logo';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

import { signup, apiErrorMessage } from '@/lib/auth';
import {
  ACRES_PER_HECTARE,
  AFRICAN_COUNTRIES,
  COUNTRIES,
  CROP_OPTIONS,
  DIAL_CODES,
  MONTHS,
  cropIcon,
} from '@/lib/constants';
import { signupSchema, STEP_FIELDS, STEP_LABELS, type SignupFormValues } from './signupSchema';
import { cn } from '@/lib/utils';

const spring = { type: 'spring' as const, stiffness: 100, damping: 15 };

export default function SignupWizard() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  // Tracks travel direction so the step slides in from the correct side.
  const [direction, setDirection] = useState(1);
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    mode: 'onTouched',
    defaultValues: {
      name: '',
      farm_country: 'Kenya',
      farm_state_region: '',
      dial_code: '+254',
      phone_local: '',
      email_address: '',
      area_value: 1,
      area_unit: 'ha',
      crop_profiles: [
        { crop_type: 'Maize', planting_month: 'March', harvest_month: 'August', average_yield_tons: 3 },
      ],
      password: '',
      confirm_password: '',
    },
  });

  const {
    register,
    control,
    handleSubmit,
    trigger,
    watch,
    setValue,
    getValues,
    formState: { errors },
  } = form;

  const crops = useFieldArray({ control, name: 'crop_profiles' });

  const countryOptions = useMemo<SelectOption[]>(
    () =>
      COUNTRIES.map((c) => ({
        value: c,
        label: c,
        group: (AFRICAN_COUNTRIES as readonly string[]).includes(c) ? 'Africa' : 'Elsewhere',
      })),
    [],
  );

  const dialOptions = useMemo<SelectOption[]>(
    () =>
      DIAL_CODES.map((d) => ({
        value: d.code,
        label: `${d.code}  ${d.country}`,
        icon: d.flag,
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

  const goNext = async () => {
    const valid = await trigger(STEP_FIELDS[step] as never, { shouldFocus: true });
    if (!valid) return;
    setDirection(1);
    setStep((s) => Math.min(STEP_LABELS.length - 1, s + 1));
  };

  const goBack = () => {
    setDirection(-1);
    setStep((s) => Math.max(0, s - 1));
  };

  const onSubmit = async (values: SignupFormValues) => {
    setServerError(null);
    setSubmitting(true);

    // The API stores farmland in hectares; convert before sending.
    const hectares =
      values.area_unit === 'acres' ? values.area_value / ACRES_PER_HECTARE : values.area_value;
    const phone = `${values.dial_code}${values.phone_local.replace(/[\s-]/g, '')}`;

    try {
      await signup({
        name: values.name.trim(),
        farm_country: values.farm_country,
        farm_state_region: values.farm_state_region.trim(),
        phone_number: phone,
        email_address: values.email_address.trim().toLowerCase(),
        area_of_farmland: Number(hectares.toFixed(4)),
        password: values.password,
        crop_profiles: values.crop_profiles.map((c) => ({
          crop_type: c.crop_type,
          planting_month: c.planting_month,
          harvest_month: c.harvest_month,
          average_yield_tons: c.average_yield_tons,
        })),
      });

      const email = encodeURIComponent(values.email_address.trim().toLowerCase());
      router.push(`/verify?email=${email}`);
    } catch (error) {
      setServerError(apiErrorMessage(error, 'We could not create your account.'));
      setSubmitting(false);
    }
  };

  const areaValue = watch('area_value');
  const areaUnit = watch('area_unit');
  const password = watch('password');
  const watchedCrops = watch('crop_profiles');

  const slide = {
    enter: (dir: number) => (reduce ? {} : { x: dir > 0 ? 60 : -60, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (dir: number) => (reduce ? {} : { x: dir > 0 ? -60 : 60, opacity: 0 }),
  };

  return (
    <div className="relative flex flex-col bg-[#FDFAF6]">
      <div className="flex items-center justify-between px-6 pt-6 lg:px-10">
        <div className="lg:invisible">
          <Logo />
        </div>
        <LanguageSwitcher />
      </div>

      <div className="flex flex-1 items-start justify-center px-5 py-8 sm:px-8 lg:px-12">
        <div className="w-full max-w-lg">
          <header className="mb-7">
            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink">
              Create your account
            </h1>
            <p className="mt-1.5 text-sm text-ink/60">
              Already farming with us?{' '}
              <Link href="/login" className="font-semibold text-soil hover:underline">
                Log in
              </Link>
            </p>
          </header>

          <StepProgress steps={STEP_LABELS} current={step} />

          <form onSubmit={handleSubmit(onSubmit)} className="mt-7" noValidate>
            <Alert tone="error" message={serverError} className="mb-5" />

            {/* Soil-texture wipe covers the swap between steps. */}
            <div className="relative overflow-hidden">
              <AnimatePresence mode="wait" custom={direction} initial={false}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={spring}
                  className="space-y-5"
                >
                  {step === 0 && (
                    <>
                      <Field label="Full name" error={errors.name?.message} htmlFor="name">
                        <input
                          id="name"
                          autoComplete="name"
                          placeholder="e.g. Amina Otieno"
                          className={cn('input', errors.name && 'border-soil')}
                          {...register('name')}
                        />
                      </Field>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <Field label="Country" error={errors.farm_country?.message} htmlFor="country">
                          <Controller
                            control={control}
                            name="farm_country"
                            render={({ field }) => (
                              <SearchableSelect
                                id="country"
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
                          htmlFor="region"
                        >
                          <input
                            id="region"
                            autoComplete="address-level1"
                            placeholder="e.g. Kisumu"
                            className={cn('input', errors.farm_state_region && 'border-soil')}
                            {...register('farm_state_region')}
                          />
                        </Field>
                      </div>

                      <Field
                        label="Phone number"
                        error={errors.dial_code?.message ?? errors.phone_local?.message}
                        htmlFor="phone"
                      >
                        <div className="flex gap-2">
                          <Controller
                            control={control}
                            name="dial_code"
                            render={({ field }) => (
                              <SearchableSelect
                                options={dialOptions}
                                value={field.value}
                                onChange={field.onChange}
                                className="w-[136px] shrink-0"
                                placeholder="Code"
                                searchPlaceholder="Search"
                                aria-label="Country dialling code"
                              />
                            )}
                          />
                          <input
                            id="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel-national"
                            placeholder="700 000 000"
                            className={cn('input', errors.phone_local && 'border-soil')}
                            {...register('phone_local')}
                          />
                        </div>
                      </Field>

                      <Field label="Email address" error={errors.email_address?.message} htmlFor="email">
                        <input
                          id="email"
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          className={cn('input', errors.email_address && 'border-soil')}
                          {...register('email_address')}
                        />
                      </Field>
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <Field
                        label="Area of farmland"
                        error={errors.area_value?.message}
                        htmlFor="area"
                        hint="However you measure your land, we will keep both units in view."
                      >
                        <div className="flex gap-2">
                          <input
                            id="area"
                            type="number"
                            step="0.01"
                            min="0"
                            inputMode="decimal"
                            className={cn('input', errors.area_value && 'border-soil')}
                            {...register('area_value', { valueAsNumber: true })}
                          />
                          <div
                            className="flex shrink-0 items-center rounded-xl border border-ink/10 bg-white p-1"
                            role="group"
                            aria-label="Area unit"
                          >
                            {(['ha', 'acres'] as const).map((unit) => (
                              <button
                                key={unit}
                                type="button"
                                aria-pressed={areaUnit === unit}
                                onClick={() => {
                                  // Convert the value so the plot keeps its real size.
                                  const current = getValues('area_value') || 0;
                                  if (unit !== areaUnit) {
                                    const converted =
                                      unit === 'acres'
                                        ? current * ACRES_PER_HECTARE
                                        : current / ACRES_PER_HECTARE;
                                    setValue('area_value', Number(converted.toFixed(2)));
                                  }
                                  setValue('area_unit', unit);
                                }}
                                className={cn(
                                  'rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors',
                                  areaUnit === unit
                                    ? 'bg-savanna text-white'
                                    : 'text-ink-muted hover:bg-mist',
                                )}
                              >
                                {unit === 'ha' ? 'Hectares' : 'Acres'}
                              </button>
                            ))}
                          </div>
                        </div>
                      </Field>

                      <FarmSizeVisualiser value={areaValue || 0} unit={areaUnit} />
                    </>
                  )}

                  {step === 2 && (
                    <div className="space-y-4">
                      {typeof errors.crop_profiles?.message === 'string' && (
                        <Alert tone="error" message={errors.crop_profiles.message} />
                      )}

                      {crops.fields.map((fieldItem, index) => {
                        const cropErrors = errors.crop_profiles?.[index];
                        const cropName = watchedCrops?.[index]?.crop_type;
                        return (
                          <motion.div
                            key={fieldItem.id}
                            initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.97 }}
                            transition={spring}
                            className="card overflow-hidden p-4"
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

                            <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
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

                                <div className="grid grid-cols-2 gap-3">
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
                                          searchPlaceholder="Search months"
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
                                          searchPlaceholder="Search months"
                                          invalid={Boolean(cropErrors?.harvest_month)}
                                          aria-label={`Harvest month for crop ${index + 1}`}
                                        />
                                      )}
                                    />
                                  </Field>
                                </div>

                                <Field
                                  label="Average yield (tonnes)"
                                  error={cropErrors?.average_yield_tons?.message}
                                >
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

                              <div className="flex justify-center sm:w-[186px]">
                                <CropCalendarWheel
                                  size={176}
                                  icon={cropIcon(cropName)}
                                  plantingMonth={watchedCrops?.[index]?.planting_month}
                                  harvestMonth={watchedCrops?.[index]?.harvest_month}
                                />
                              </div>
                            </div>
                          </motion.div>
                        );
                      })}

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
                        className="group flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed
                                   border-savanna/30 py-3.5 font-heading text-sm font-semibold text-savanna
                                   transition-colors hover:border-savanna/60 hover:bg-savanna/5"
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
                    </div>
                  )}

                  {step === 3 && (
                    <>
                      <Field label="Password" error={errors.password?.message} htmlFor="password">
                        <PasswordField
                          id="password"
                          autoComplete="new-password"
                          placeholder="At least 8 characters"
                          invalid={Boolean(errors.password)}
                          {...register('password')}
                        />
                      </Field>

                      <PasswordStrength password={password ?? ''} />

                      <Field
                        label="Confirm password"
                        error={errors.confirm_password?.message}
                        htmlFor="confirm"
                      >
                        <PasswordField
                          id="confirm"
                          autoComplete="new-password"
                          placeholder="Type it again"
                          invalid={Boolean(errors.confirm_password)}
                          {...register('confirm_password')}
                        />
                      </Field>

                      <p className="text-xs leading-relaxed text-ink-muted">
                        By creating an account you agree that YieldSense may use your farm details to
                        generate forecasts and advisory guidance. Your data stays yours.
                      </p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex items-center gap-3">
              {step > 0 && (
                <button type="button" onClick={goBack} className="btn-ghost">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </button>
              )}

              {step < STEP_LABELS.length - 1 ? (
                <button type="button" onClick={goNext} className="btn-primary group ml-auto">
                  Continue
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </button>
              ) : (
                <button type="submit" disabled={submitting} className="btn-primary ml-auto">
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Planting your account…
                    </>
                  ) : (
                    <>
                      Create account
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------- field shell ------------------------------- */

interface FieldProps {
  label: string;
  error?: string;
  htmlFor?: string;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, error, htmlFor, hint, children }: FieldProps) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && !error && <p className="mt-1.5 text-[11px] text-ink-muted">{hint}</p>}
      {error && (
        <p role="alert" className="mt-1.5 text-[12px] font-medium text-soil">
          {error}
        </p>
      )}
    </div>
  );
}
