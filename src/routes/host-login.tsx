import React, { useState } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';

export const HostLoginPage: React.FC<{ session: Session | null | undefined }> = ({ session }) => {
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from || '/admin/events';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (session) return <Navigate to={from} replace />;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    // Session change redirects via the guard above
    if (error) setError(error.message === 'Invalid login credentials' ? 'Wrong email or password.' : error.message);
  };

  const field = 'w-full rounded-xl border border-zinc-800 bg-[#ffffff] px-3.5 py-2.5 text-base text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none';

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-16">
      <form onSubmit={onSubmit} className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-[#ffffff] p-7 shadow-sm space-y-5">
        <div>
          <div className="size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-bold mb-4">TN</div>
          <h1 className="text-xl font-bold text-white">Event host sign in</h1>
          <p className="mt-1 text-xs text-zinc-400">This portal is for ExploreTN event organisers. Visitors can browse events on the main ExploreTN website.</p>
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-300">Email</span>
          <input className={field} type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-zinc-300">Password</span>
          <input className={field} type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="text-xs text-rose-400">{error}</p>}
        <Button type="submit" size="lg" loading={loading} className="w-full">Sign in</Button>
        <p className="text-[11px] text-zinc-500">No account? Host accounts are created by the ExploreTN team.</p>
      </form>
    </div>
  );
};
