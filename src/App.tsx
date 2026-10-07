import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { PublicNav } from '@/components/layout/public-nav';
import { EventsHomePage } from '@/routes/events-home';
import { EventDetailPage } from '@/routes/event-detail';
import { UserParticipationPage } from '@/routes/user-participation';
import { EventLiveAttendeesPage } from '@/routes/event-live-attendees';
import { EventAdminManagementPage } from '@/routes/event-admin-management';

export function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#090d12] text-zinc-100 flex flex-col font-sans">
        <PublicNav />
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/events" replace />} />
            <Route path="/events" element={<EventsHomePage />} />
            <Route path="/events/:slug" element={<EventDetailPage />} />
            <Route path="/my-participations" element={<UserParticipationPage />} />
            <Route path="/admin/attendees" element={<EventLiveAttendeesPage />} />
            <Route path="/admin/events" element={<EventAdminManagementPage />} />
            <Route path="*" element={<Navigate to="/events" replace />} />
          </Routes>
        </main>
        {/* Footer */}
        <footer className="border-t border-zinc-800/80 py-8 px-4 text-center text-xs font-mono text-zinc-500">
          ExploreTN Platform Ecosystem · Tamil Nadu Events & Cultural Expeditions
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
