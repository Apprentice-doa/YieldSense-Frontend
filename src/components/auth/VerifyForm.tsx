'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Loader2, Terminal } from 'lucide-react';

import OtpInput from './OtpInput';
import FlyingEnvelope from './FlyingEnvelope';
import ConfettiBurst from '@/components/ui/ConfettiBurst';
import Alert from '@/components/ui/Alert';
import Logo from '@/components/ui/Logo';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';

import { verifyContact, apiErrorMessage } from '@/lib/auth';
import { DEV_OTP, IS_DEV } from '@/lib/constants';

const RESEND_SECONDS = 45;

export default function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const reduce = useReducedMotion();

  const email = params.get('email') ?? '';
  const phone = params.get('phone') ?? '';
  const contact = email || phone;

  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'verifying' | 'success'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (countdown <= 0) return undefined;
    const id = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  const submit = useCallback(
    async (value: string) => {
      if (value.length !== 6 || status !== 'idle') return;
      setError(null);
      setStatus('verifying');
      try {
        await verifyContact({
          ...(email ? { email_address: email } : { phone_number: phone }),
          otp: value,
        });
        setStatus('success');
        // Let the confetti land before moving on.
        setTimeout(() => router.push('/login?verified=1'), 1900);
      } catch (err) {
        setStatus('idle');
        setCode('');
        setError(apiErrorMessage(err, 'That code did not match. Try again.'));
      }
    },
    [email, phone, router, status],
  );

  return (
    <div className="relative flex flex-col bg-[#FDFAF6]">
      <div className="flex items-center justify-between px-6 pt-6 lg:px-10">
        <div className="lg:invisible">
          <Logo />
        </div>
        <LanguageSwitcher />
      </div>

      <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md text-center">
          <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
              >
                <div className="relative mx-auto grid h-28 w-28 place-items-center">
                  <ConfettiBurst />
                  <motion.div
                    className="grid h-24 w-24 place-items-center rounded-full bg-savanna"
                    initial={reduce ? false : { scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200, damping: 14 }}
                  >
                    <motion.svg width="44" height="44" viewBox="0 0 44 44" fill="none" aria-hidden="true">
                      <motion.path
                        d="M12 23 L19 30 L32 15"
                        stroke="#FFFFFF"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        initial={reduce ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.5, delay: 0.15, ease: 'easeOut' }}
                      />
                    </motion.svg>
                  </motion.div>
                </div>

                <h1 className="mt-7 font-heading text-3xl font-extrabold text-ink">
                  You&apos;re verified 🌾
                </h1>
                <p className="mt-2 text-[15px] text-ink/65">
                  Your account is active. Taking you to the login page…
                </p>
                <Link href="/login" className="btn-primary mt-6">
                  Continue to login
                </Link>
              </motion.div>
            ) : (
              <motion.div
                key="form"
                initial={reduce ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ type: 'spring', stiffness: 100, damping: 15 }}
              >
                <FlyingEnvelope />

                <h1 className="mt-4 font-heading text-3xl font-extrabold tracking-tight text-ink">
                  Enter your code
                </h1>
                <p className="mx-auto mt-2 max-w-sm text-[15px] leading-relaxed text-ink/65">
                  {contact ? (
                    <>
                      We sent a six-digit code to{' '}
                      <span className="font-semibold text-ink">{contact}</span>.
                    </>
                  ) : (
                    'Enter the six-digit code sent to your registered contact.'
                  )}
                </p>

                <div className="mt-8">
                  <OtpInput
                    value={code}
                    onChange={setCode}
                    onComplete={submit}
                    disabled={status === 'verifying'}
                    invalid={Boolean(error)}
                  />
                </div>

                <div className="mt-5">
                  <Alert tone="error" message={error} />
                </div>

                <button
                  type="button"
                  onClick={() => submit(code)}
                  disabled={code.length !== 6 || status === 'verifying'}
                  className="btn-primary mt-6 w-full"
                >
                  {status === 'verifying' ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Verifying…
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      Verify account
                    </>
                  )}
                </button>

                <div className="mt-5 text-sm text-ink-muted">
                  {countdown > 0 ? (
                    <p aria-live="polite">
                      Didn&apos;t get it? Resend in{' '}
                      <span className="font-mono font-semibold text-ink">{countdown}s</span>
                    </p>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCountdown(RESEND_SECONDS);
                        setError(null);
                      }}
                      className="font-semibold text-soil hover:underline"
                    >
                      Resend code
                    </button>
                  )}
                </div>

                {IS_DEV && (
                  <div className="mt-7 flex items-center justify-center gap-2 rounded-xl border border-dashed border-rain/40 bg-rain/5 px-4 py-2.5 text-xs text-rain-dark">
                    <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      Dev OTP: <span className="font-mono font-bold">{DEV_OTP}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setCode(DEV_OTP)}
                      className="ml-1 rounded-md bg-rain/15 px-2 py-0.5 font-semibold hover:bg-rain/25"
                    >
                      Fill
                    </button>
                  </div>
                )}

                <p className="mt-6 text-xs text-ink-muted">
                  Wrong details?{' '}
                  <Link href="/signup" className="font-semibold text-soil hover:underline">
                    Start over
                  </Link>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
