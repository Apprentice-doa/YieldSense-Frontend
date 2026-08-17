'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';

import Sidebar from './Sidebar';
import LoadingHarvest from '@/components/ui/LoadingHarvest';
import { useRequireAuth, useAuth } from '@/hooks/useAuth';
import { MobileNavContext } from './mobileNavContext';

/**
 * Authenticated shell: guards the route, holds the sidebar, and offsets the
 * content for the rail width. Pages render their own TopBar so each can set
 * its own title — chat, for instance, needs the full height.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const { ready, hydrated } = useRequireAuth();
  const { farmerId, farmer, refreshProfile } = useAuth();
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Restore the rail preference across sessions.
  useEffect(() => {
    const stored = localStorage.getItem('yieldsense-sidebar-collapsed');
    if (stored === '1') setCollapsed(true);
  }, []);

  useEffect(() => {
    localStorage.setItem('yieldsense-sidebar-collapsed', collapsed ? '1' : '0');
  }, [collapsed]);

  // Close the drawer whenever the route changes.
  useEffect(() => setMobileOpen(false), [pathname]);

  // Refresh the profile once per session so crop edits elsewhere show up.
  useEffect(() => {
    if (ready && farmerId && !farmer) void refreshProfile();
  }, [ready, farmerId, farmer, refreshProfile]);

  if (!hydrated) {
    return <LoadingHarvest fullscreen message="Opening your farm…" />;
  }

  if (!ready) {
    // useRequireAuth is already redirecting; show the harvest loader meanwhile.
    return <LoadingHarvest fullscreen message="Redirecting to login…" />;
  }

  return (
    <MobileNavContext.Provider value={{ openMobileNav: () => setMobileOpen(true) }}>
      <div className="min-h-screen">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((v) => !v)}
          mobileOpen={mobileOpen}
          onCloseMobile={() => setMobileOpen(false)}
        />

        {/* The rail width is a CSS variable so the offset only applies at lg+. */}
        <div
          className="min-h-screen transition-[padding] duration-300 ease-out lg:pl-[var(--rail-width)]"
          style={{ '--rail-width': collapsed ? '76px' : '264px' } as React.CSSProperties}
        >
          <main id="main">{children}</main>
        </div>
      </div>
    </MobileNavContext.Provider>
  );
}
