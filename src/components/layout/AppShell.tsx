'use client';

import { useState } from 'react';
import { BottomNav } from './BottomNav';
import { KantoBackdrop } from './KantoBackdrop';
import { SiteFooter } from './SiteFooter';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';

export function AppShell({
  authSlot,
  children,
}: {
  authSlot: React.ReactNode;
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="relative isolate flex min-h-screen text-ink">
      <KantoBackdrop />

      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar authSlot={authSlot} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        <SiteFooter />
      </div>

      <BottomNav />
    </div>
  );
}
