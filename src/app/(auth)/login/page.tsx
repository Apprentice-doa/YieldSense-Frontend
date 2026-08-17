import { Suspense } from 'react';
import type { Metadata } from 'next';
import LoginPanel from '@/components/auth/LoginPanel';
import LoginForm from '@/components/auth/LoginForm';
import LoadingHarvest from '@/components/ui/LoadingHarvest';

export const metadata: Metadata = {
  title: 'Log in',
  description: 'Sign in to your YieldSense farm dashboard.',
};

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <LoginPanel />
      <Suspense fallback={<LoadingHarvest message="Loading…" />}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
