import type { Metadata } from 'next';
import ProfileView from '@/components/profile/ProfileView';

export const metadata: Metadata = {
  title: 'Profile',
  description: 'Manage your farm details and crop profiles.',
};

export default function ProfilePage() {
  return <ProfileView />;
}
