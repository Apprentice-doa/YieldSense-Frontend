import type { Metadata } from 'next';
import DashboardView from '@/components/dashboard/DashboardView';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Your farm command centre: yield forecast, crop timelines and advisories.',
};

export default function DashboardPage() {
  return <DashboardView />;
}
