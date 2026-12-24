import React from 'react';
import { wrapReactRouterRouting } from '@sentry/react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicNav } from '@/components/layout/public-nav';
import { EventLiveAttendeesPage } from '@/routes/event-live-attendees';
import { EventAdminManagementPage } from '@/routes/event-admin-management';
import { HostLoginPage } from '@/routes/host-login';
import { useSession, RequireHost } from '@/lib/auth';

// Same routes; Sentry names page-speed reports after them.
const SentryRoutes = wrapReactRouterRouting(Routes);

export function App() {
  const session = useSession();
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#f8fbff] text-zinc-100 flex flex-col font-sans">
        <PublicNav session={session} />
        <main className="flex-1">
          <SentryRoutes>
            {/* Host-only portal: public visitors browse events on the main ExploreTN site */}
            <Route path="/" element={<Navigate to="/admin/events" replace />} />
            <Route path="/login" element={<HostLoginPage session={session} />} />
            <Route path="/admin/attendees" element={<RequireHost session={session}><EventLiveAttendeesPage /></RequireHost>} />
            <Route path="/admin/events" element={<RequireHost session={session}><EventAdminManagementPage /></RequireHost>} />
            <Route path="*" element={<Navigate to="/admin/events" replace />} />
          </SentryRoutes>
        </main>
        {/* Footer */}
        <footer className="border-t border-zinc-800/80 py-8 px-4 text-center text-xs font-mono text-zinc-500">
          ExploreTN Event Host Portal · for event organisers
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
