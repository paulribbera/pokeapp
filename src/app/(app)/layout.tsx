import { Suspense } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import {
  AuthSessionBadge,
  AuthSessionBadgeSkeleton,
} from '@/components/layout/AuthSessionBadge';

export default function AppGroupLayout({ children }: LayoutProps<'/'>) {
  return (
    <AppShell
      authSlot={
        <Suspense fallback={<AuthSessionBadgeSkeleton />}>
          <AuthSessionBadge />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}
