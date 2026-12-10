import React, { useEffect, useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';

// undefined = still checking, null = signed out
export function useSession(): Session | null | undefined {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);
  return session;
}

// app_metadata can only be set by the ExploreTN team (service role), never by the user
export const isHost = (s: Session) => s.user.app_metadata?.role === 'event_host';

// UI gate only: the database refuses saves from anyone who is not a host right now (RLS + is_event_host()).
// The login token keeps its role for up to an hour, so ask the database whether this account is
// still a host (is_event_host() reads the live account) and sign out the moment it is not.
function useSignOutWhenRemoved(session: Session | null | undefined) {
  const userId = session?.user.id;
  useEffect(() => {
    if (!userId) return;
    const check = async () => {
      const { data, error } = await supabase.rpc('is_event_host');
      if (!error && data === false) await supabase.auth.signOut();
    };
    check();
    const timer = window.setInterval(check, 30_000);
    window.addEventListener('focus', check);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', check);
    };
  }, [userId]);
}

export const RequireHost: React.FC<{ session: Session | null | undefined; children: React.ReactNode }> = ({ session, children }) => {
  const location = useLocation();
  useSignOutWhenRemoved(session);
  if (session === undefined) {
    return <div className="py-32 text-center text-xs font-mono text-zinc-500">Checking your host session…</div>;
  }
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (!isHost(session)) {
    return (
      <div className="py-32 px-4 text-center space-y-3">
        <p className="text-sm font-semibold text-white">This account is not an event host.</p>
        <p className="text-xs text-zinc-400">Ask the ExploreTN team to give {session.user.email} host access.</p>
        <button type="button" onClick={() => supabase.auth.signOut()} className="text-xs font-semibold text-emerald-400 underline cursor-pointer">Sign out</button>
      </div>
    );
  }
  return <>{children}</>;
};
