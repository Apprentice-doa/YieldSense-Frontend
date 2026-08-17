'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Loader2, Mail, Phone } from 'lucide-react';

import PasswordField from '@/components/ui/PasswordField';
import SearchableSelect from '@/components/ui/SearchableSelect';
import Alert from '@/components/ui/Alert';
import Logo from '@/components/ui/Logo';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import WeatherIcon from '@/components/weather/WeatherIcon';
import { useTimeOfDay } from './TimeOfDayScene';

import { login, apiErrorMessage } from '@/lib/auth';
import { DIAL_CODES } from '@/lib/constants';
import { greetingFor } from '@/lib/weather';
import { cn } from '@/lib/utils';
import type { WeatherCondition } from '@/types/weather';

const schema = z.object({
  mode: z.enum(['email', 'phone']),
  email_address: z.string().trim().optional(),
  dial_code: z.string(),
  phone_local: z.string().trim().optional(),
  password: z.string().min(1, 'Enter your password'),
}).superRefine((data, ctx) => {
  // Exactly one identifier goes to the API, so validate whichever tab is active.
  if (data.mode === 'email') {
    if (!data.email_address || !z.string().email().safeParse(data.email_address).success) {
      ctx.addIssue({ code: 'custom', path: ['email_address'], message: 'Enter a valid email address' });
    }
  } else if (!data.phone_local || data.phone_local.replace(/\D/g, '').length < 6) {
    ctx.addIssue({ code: 'custom', path: ['phone_local'], message: 'Enter your phone number' });
  }
});

type LoginValues = z.infer<typeof schema>;

const TOD_CONDITION: Record<string, WeatherCondition> = {
  morning: 'sunny',
  afternoon: 'sunny',
  evening: 'cloudy',
  night: 'night',
};

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const tod = useTimeOfDay();

  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [serverError, setServerError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (params.get('verified')) {
      setNotice('Your account is verified. Log in to open your dashboard.');
    }
  }, [params]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(schema),
    mode: 'onTouched',
    defaultValues: { mode: 'email', email_address: '', dial_code: '+254', phone_local: '', password: '' },
  });

  const dialCode = watch('dial_code');

  const switchMode = (next: 'email' | 'phone') => {
    setMode(next);
    setValue('mode', next);
    setServerError(null);
  };

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    setSubmitting(true);
    try {
      await login(
        values.mode === 'email'
          ? { email_address: values.email_address!.trim().toLowerCase(), password: values.password }
          : {
              phone_number: `${values.dial_code}${values.phone_local!.replace(/[\s-]/g, '')}`,
              password: values.password,
            },
      );
      router.push('/dashboard');
    } catch (error) {
      setServerError(apiErrorMessage(error, 'We could not log you in.'));
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex flex-col bg-[#FDFAF6]">
      <div className="flex items-center justify-between px-6 pt-6 lg:px-10">
        <div className="lg:invisible">
          <Logo />
        </div>
        <LanguageSwitcher />
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 15 }}
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-ink/8 bg-white px-3 py-1.5 shadow-sm lg:hidden">
              <WeatherIcon condition={TOD_CONDITION[tod]} size={18} />
              <span className="text-xs font-semibold text-ink/75">{greetingFor(tod)}</span>
            </div>

            <h1 className="font-heading text-3xl font-extrabold tracking-tight text-ink">
              Welcome back
            </h1>
            <p className="mt-1.5 text-sm text-ink/60">
              New to YieldSense?{' '}
              <Link href="/signup" className="font-semibold text-soil hover:underline">
                Create an account
              </Link>
            </p>
          </motion.div>

          <div className="mt-7">
            <Alert tone="success" message={notice} className="mb-4" />
            <Alert tone="error" message={serverError} className="mb-4" />
          </div>

          {/* Email / phone toggle. */}
          <div
            className="relative mb-6 grid grid-cols-2 rounded-xl border border-ink/8 bg-white p-1"
            role="tablist"
            aria-label="Login method"
          >
            {(['email', 'phone'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={cn(
                  'relative z-10 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors',
                  mode === m ? 'text-white' : 'text-ink-muted hover:text-ink',
                )}
              >
                {m === 'email' ? <Mail className="h-4 w-4" /> : <Phone className="h-4 w-4" />}
                {m === 'email' ? 'Email' : 'Phone'}
              </button>
            ))}
            <motion.span
              aria-hidden="true"
              layout
              className="absolute inset-y-1 z-0 w-[calc(50%-4px)] rounded-lg bg-soil"
              animate={{ left: mode === 'email' ? 4 : 'calc(50% + 0px)' }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            />
          </div>

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <input type="hidden" {...register('mode')} />

            {mode === 'email' ? (
              <motion.div
                key="email"
                initial={reduce ? false : { opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
              >
                <label className="label" htmlFor="login-email">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className={cn('input', errors.email_address && 'border-soil')}
                  {...register('email_address')}
                />
                {errors.email_address && (
                  <p role="alert" className="mt-1.5 text-[12px] font-medium text-soil">
                    {errors.email_address.message}
                  </p>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="phone"
                initial={reduce ? false : { opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
              >
                <label className="label" htmlFor="login-phone">
                  Phone number
                </label>
                <div className="flex gap-2">
                  <SearchableSelect
                    options={DIAL_CODES.map((d) => ({
                      value: d.code,
                      label: `${d.code}  ${d.country}`,
                      icon: d.flag,
                    }))}
                    value={dialCode}
                    onChange={(v) => setValue('dial_code', v)}
                    className="w-[136px] shrink-0"
                    placeholder="Code"
                    aria-label="Country dialling code"
                  />
                  <input
                    id="login-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel-national"
                    placeholder="700 000 000"
                    className={cn('input', errors.phone_local && 'border-soil')}
                    {...register('phone_local')}
                  />
                </div>
                {errors.phone_local && (
                  <p role="alert" className="mt-1.5 text-[12px] font-medium text-soil">
                    {errors.phone_local.message}
                  </p>
                )}
              </motion.div>
            )}

            <div>
              <label className="label" htmlFor="login-password">
                Password
              </label>
              <PasswordField
                id="login-password"
                autoComplete="current-password"
                placeholder="Your password"
                invalid={Boolean(errors.password)}
                {...register('password')}
              />
              {errors.password && (
                <p role="alert" className="mt-1.5 text-[12px] font-medium text-soil">
                  {errors.password.message}
                </p>
              )}
            </div>

            <button type="submit" disabled={submitting} className="btn-primary group w-full">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Opening your farm…
                </>
              ) : (
                <>
                  Log in
                  <ArrowRight
                    className="h-4 w-4 transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-xs text-ink-muted">
            Not verified yet?{' '}
            <Link href="/verify" className="font-semibold text-soil hover:underline">
              Enter your code
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
