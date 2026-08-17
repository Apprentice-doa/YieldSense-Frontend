import { Suspense } from 'react';
import type { Metadata } from 'next';
import AuthSplitPanel from '@/components/auth/AuthSplitPanel';
import VerifyForm from '@/components/auth/VerifyForm';
import LoadingHarvest from '@/components/ui/LoadingHarvest';

export const metadata: Metadata = {
  title: 'Verify your account',
  description: 'Confirm the six-digit code we sent you to activate your YieldSense account.',
};

export default function VerifyPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <AuthSplitPanel
        eyebrow="One last step"
        title="Confirm it's really you."
        body="We sent a six-digit code to the contact you registered. Enter it and your farm dashboard opens."
      />
      {/* useSearchParams needs a Suspense boundary during prerender. */}
      <Suspense fallback={<LoadingHarvest message="Loading verification…" />}>
        <VerifyForm />
      </Suspense>
    </div>
  );
}
