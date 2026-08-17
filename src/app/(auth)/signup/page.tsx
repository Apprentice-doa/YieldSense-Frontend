import type { Metadata } from 'next';
import AuthSplitPanel from '@/components/auth/AuthSplitPanel';
import SignupWizard from '@/components/auth/SignupWizard';

export const metadata: Metadata = {
  title: 'Create your account',
  description: 'Register your farm with YieldSense and get your first yield forecast.',
};

export default function SignupPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
      <AuthSplitPanel
        eyebrow="Join YieldSense"
        title="Your season, mapped before the first rain."
        body="Tell us what you grow and where you grow it. We turn your crop calendar into a forecast you can plan around — and an AI advisor that already knows your farm."
      />
      <SignupWizard />
    </div>
  );
}
