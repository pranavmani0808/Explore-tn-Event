import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Search,
  CheckCircle2,
  XCircle,
  Armchair,
  Filter,
  Download,
  Calendar,
  Sparkles,
  UserCheck,
  UserX
} from 'lucide-react';
import {
  getUserBookings,
  toggleCheckIn,
  allocateSeats,
  updateBookingStatus,
  EventBooking
} from '@/lib/state/events-state-manager';
import { getEventsList } from '@/lib/data/events-data';
import { MAIN_SITE } from '@/components/layout/public-nav';

export const EventLiveAttendeesPage: React.FC = () => {
  const [bookings, setBookings] = useState<EventBooking[]>(() => getUserBookings());
  const [selectedEventId, setSelectedEventId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [filterCheckIn, setFilterCheckIn] = useState<'all' | 'checked_in' | 'not_checked_in'>('all');

  // Modal / Seat editing state
  const [editingBooking, setEditingBooking] = useState<EventBooking | null>(null);
  const [seatInput, setSeatInput] = useState('');

  const allEvents = getEventsList();

  useEffect(() => {
    const handleUpdate = () => {
      setBookings(getUserBookings());
    };
    window.addEventListener('etn_event_bookings_updated', handleUpdate);
    return () => window.removeEventListener('etn_event_bookings_updated', handleUpdate);
  }, []);

  const handleOpenSeatModal = (b: EventBooking) => {
    setEditingBooking(b);
    setSeatInput((b.allocatedSeats || []).join(', '));
  };

  const handleSaveSeats = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBooking) return;
    const splitSeats = seatInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    allocateSeats(editingBooking.id, splitSeats);
    setEditingBooking(null);
  };

  const filteredBookings = bookings.filter((b) => {
    const matchEvent = selectedEventId === 'all' || b.eventId === selectedEventId;
    const matchSearch =
      b.userName.toLowerCase().includes(search.toLowerCase()) ||
      b.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      b.eventTitle.toLowerCase().includes(search.toLowerCase()) ||
      (b.allocatedSeats && b.allocatedSeats.join(' ').toLowerCase().includes(search.toLowerCase()));

    let matchCheck = true;
    if (filterCheckIn === 'checked_in') matchCheck = !!b.checkedIn;
    if (filterCheckIn === 'not_checked_in') matchCheck = !b.checkedIn;

    return matchEvent && matchSearch && matchCheck;
  });

  const totalAttendees = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const checkedInCount = bookings.filter((b) => b.status === 'CONFIRMED' && b.checkedIn).length;
  const totalSeatsAllocated = bookings
    .filter((b) => b.status === 'CONFIRMED' && b.allocatedSeats && b.allocatedSeats.length > 0)
    .reduce((sum, b) => sum + (b.allocatedSeats?.length || 0), 0);

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <UserCheck className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Live Event Day & User Attendance Management
              </h1>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Real-time check-ins, attendee verification, and dynamic seat/spot allocations
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/events"
            className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-white font-mono"
          >
            Manage Events
          </Link>
          <a
            href={MAIN_SITE}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-colors"
          >
            Public Catalog ↗
          </a>
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#ffffff] border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Registered Attendees
            </span>
            <span className="text-2xl font-bold font-mono text-white mt-0.5 block">
              {totalAttendees}
            </span>
          </div>
          <div className="size-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300">
            <Users className="size-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#ffffff] border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Live Checked-In Count
            </span>
            <span className="text-2xl font-bold font-mono text-emerald-400 mt-0.5 block">
              {checkedInCount} / {totalAttendees}
            </span>
          </div>
          <div className="size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <UserCheck className="size-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#ffffff] border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Allocated Seats / Passes
            </span>
            <span className="text-2xl font-bold font-mono text-cyan-400 mt-0.5 block">
              {totalSeatsAllocated} spots
            </span>
          </div>
          <div className="size-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Armchair className="size-5" />
          </div>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="p-4 rounded-2xl bg-[#ffffff] border border-zinc-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 size-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search attendee by name, email, or seat number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Select Event */}
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-mono focus:outline-none max-w-[200px]"
          >
            <option value="all">All Experiences</option>
            {allEvents.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.title}
              </option>
            ))}
          </select>

          {/* Filter Check-In status */}
          <div className="flex items-center gap-1 bg-zinc-900 p-1 border border-zinc-800 rounded-xl text-xs font-mono">
            <button
              onClick={() => setFilterCheckIn('all')}
              className={`px-2.5 py-1 rounded-lg ${filterCheckIn === 'all' ? 'bg-emerald-500 text-black font-bold' : 'text-zinc-400 hover:text-white'}`}
            >
              All
            </button>
            <button
              onClick={() => setFilterCheckIn('checked_in')}
              className={`px-2.5 py-1 rounded-lg ${filterCheckIn === 'checked_in' ? 'bg-emerald-500 text-black font-bold' : 'text-zinc-400 hover:text-white'}`}
            >
              Checked In
            </button>
            <button
              onClick={() => setFilterCheckIn('not_checked_in')}
              className={`px-2.5 py-1 rounded-lg ${filterCheckIn === 'not_checked_in' ? 'bg-emerald-500 text-black font-bold' : 'text-zinc-400 hover:text-white'}`}
            >
              Pending
            </button>
          </div>
        </div>
      </div>

      {/* Attendees Table */}
      <div className="rounded-2xl bg-[#ffffff] border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 border-b border-zinc-800 text-[10px] font-mono uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3">Attendee</th>
                <th className="px-4 py-3">Event</th>
                <th className="px-4 py-3">Seats & Allocation</th>
                <th className="px-4 py-3">Booking Status</th>
                <th className="px-4 py-3">Live Check-In</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-zinc-500 font-mono">
                    No attendee records found matching the filter.
                  </td>
                </tr>
              ) : (
                filteredBookings.map((b) => (
                  <tr key={b.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-bold text-white">{b.userName}</div>
                      <div className="font-mono text-[11px] text-zinc-400">{b.userEmail}</div>
                      {b.userPhone && (
                        <div className="font-mono text-[10px] text-zinc-500">{b.userPhone}</div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 max-w-[200px]">
                      <div className="font-medium text-white truncate">{b.eventTitle}</div>
                      <div className="font-mono text-[10px] text-zinc-500">
                        {b.bookingType} · ₹{b.totalAmount}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-mono text-zinc-300">
                        Qty: <strong>{b.numberOfSeats}</strong>
                      </div>
                      {b.allocatedSeats && b.allocatedSeats.length > 0 ? (
                        <div className="mt-1 flex flex-wrap gap-1">
                          {b.allocatedSeats.map((seat, i) => (
                            <span
                              key={i}
                              className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/50 font-mono text-[10px]"
                            >
                              {seat}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-[10px] font-mono text-amber-400 block mt-0.5">
                          ⚠️ Not yet assigned
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 font-mono">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          b.status === 'CONFIRMED'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <button
                        onClick={() => toggleCheckIn(b.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                          b.checkedIn
                            ? 'bg-emerald-500 text-black shadow-sm'
                            : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700'
                        }`}
                      >
                        {b.checkedIn ? (
                          <>
                            <CheckCircle2 className="size-3.5" />
                            <span>Checked In</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="size-3.5 text-zinc-400" />
                            <span>Mark Present</span>
                          </>
                        )}
                      </button>
                      {b.checkedIn && b.checkedInAt && (
                        <div className="text-[10px] font-mono text-zinc-500 mt-1">
                          At: {new Date(b.checkedInAt).toLocaleTimeString()}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right space-x-2">
                      <button
                        onClick={() => handleOpenSeatModal(b)}
                        className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono border border-zinc-700 cursor-pointer"
                        title="Allocate Seats or Spots"
                      >
                        Assign Seats
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Seat Allocation Modal */}
      {editingBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#ffffff] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-white">Allocate Seat / Spot</h3>
                <p className="text-xs text-zinc-400 font-mono mt-0.5">
                  Attendee: {editingBooking.userName} ({editingBooking.numberOfSeats} spots)
                </p>
              </div>
              <button onClick={() => setEditingBooking(null)} className="text-zinc-500 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveSeats} className="space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                  Seat Numbers / Labels (Comma separated)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Row A - Seat 4, Row A - Seat 5 or Van Seat 10"
                  value={seatInput}
                  onChange={(e) => setSeatInput(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                />
                <p className="text-[11px] text-zinc-500 mt-1.5 font-mono">
                  Separate multiple seats by comma (e.g. "Seat #1, Seat #2")
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setEditingBooking(null)}
                  className="px-3.5 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400"
                >
                  Save Seat Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
