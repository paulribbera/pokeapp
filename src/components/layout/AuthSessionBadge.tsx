import { createSupabaseServerClient } from '@/lib/supabase/server';
import { SIGN_IN_BONUS_TICKETS } from '@/types/trainer';

export async function AuthSessionBadge() {
  let userEmail: string | null = null;

  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;
  } catch {
    userEmail = null;
  }

  if (userEmail) {
    return (
      <div className="inline-flex h-9 items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
        <span className="h-2 w-2 rounded-full bg-emerald-500" />
        <span className="max-w-[130px] truncate">{userEmail}</span>
      </div>
    );
  }

  return (
    <div
      title={`Al iniciar sesión recibirás +${SIGN_IN_BONUS_TICKETS} tiradas extra`}
      className="inline-flex h-9 items-center gap-2 rounded-xl border border-border-subtle bg-surface-muted px-2.5 text-xs font-semibold text-ink"
    >
      <span className="h-2 w-2 rounded-full bg-poke-gold" />
      <span>Invitado</span>
      <span className="hidden rounded-md bg-poke-red-soft px-1.5 py-0.5 text-[10px] font-bold text-poke-red md:inline-block">
        +{SIGN_IN_BONUS_TICKETS} tiradas al entrar
      </span>
    </div>
  );
}

export function AuthSessionBadgeSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="h-9 w-28 animate-pulse rounded-xl border border-border-subtle bg-surface-muted"
    />
  );
}
