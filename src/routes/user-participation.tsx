import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Ticket,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Armchair,
  Search,
  Filter
} from 'lucide-react';
import { getUserBookings, updateBookingStatus, EventBooking } from '@/lib/state/events-state-manager';
import { getEventsList } from '@/lib/data/events-data';

export const UserParticipationPage: React.FC = () => {
  const [bookings, setBookings] = useState<EventBooking[]>(() => getUserBookings());
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState('');
  const allEvents = getEventsList();

  useEffect(() => {
    const handleUpdate = () => {
      setBookings(getUserBookings());
    };
    window.addEventListener('etn_event_bookings_updated', handleUpdate);
    return () => window.removeEventListener('etn_event_bookings_updated', handleUpdate);
  }, []);

  const handleCancel = (bookingId: string) => {
    if (window.confirm('Are you sure you want to cancel this booking/registration?')) {
      updateBookingStatus(bookingId, 'CANCELLED');
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchStatus = filterStatus === 'all' || b.status.toLowerCase() === filterStatus.toLowerCase();
    const matchSearch =
      b.eventTitle.toLowerCase().includes(search.toLowerCase()) ||
      b.userName.toLowerCase().includes(search.toLowerCase()) ||
      b.userEmail.toLowerCase().includes(search.toLowerCase()) ||
      b.id.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const confirmedCount = bookings.filter((b) => b.status === 'CONFIRMED').length;
  const attendedCount = bookings.filter((b) => b.checkedIn).length;
  const totalSpent = bookings
    .filter((b) => b.status === 'CONFIRMED')
    .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Ticket className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                My Bookings & Event Participation
              </h1>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Participation history, confirmed registrations, and allocated seats
              </p>
            </div>
          </div>
        </div>

        <Link
          to="/events"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-colors self-start md:self-auto"
        >
          <span>Explore More Events</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-2xl bg-[#0d121a] border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Active Bookings
            </span>
            <span className="text-2xl font-bold font-mono text-emerald-400 mt-0.5 block">
              {confirmedCount}
            </span>
          </div>
          <div className="size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="size-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0d121a] border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Events Attended / Checked-in
            </span>
            <span className="text-2xl font-bold font-mono text-cyan-400 mt-0.5 block">
              {attendedCount}
            </span>
          </div>
          <div className="size-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <Calendar className="size-5" />
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0d121a] border border-zinc-800 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono uppercase text-zinc-400 font-bold block">
              Total Booking Value
            </span>
            <span className="text-2xl font-bold font-mono text-white mt-0.5 block">
              ₹{totalSpent.toLocaleString()}
            </span>
          </div>
          <div className="size-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Ticket className="size-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-3 rounded-2xl bg-[#0d121a] border border-zinc-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 size-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search your bookings or event name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto">
          {['all', 'confirmed', 'cancelled'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono uppercase tracking-wider transition-all cursor-pointer ${
                filterStatus === st
                  ? 'bg-emerald-500 text-black font-bold shadow-sm'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <div className="py-16 text-center space-y-3 rounded-3xl bg-[#0d121a] border border-zinc-800">
          <Ticket className="size-10 text-zinc-600 mx-auto" />
          <h3 className="text-base font-bold text-white">No Participations Found</h3>
          <p className="text-xs text-zinc-400 font-mono max-w-sm mx-auto">
            You don't have any event bookings matching this filter.
          </p>
          <Link
            to="/events"
            className="inline-block mt-2 px-4 py-2 bg-emerald-500 text-black text-xs font-bold rounded-xl"
          >
            Browse Events
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const matchedEvent = allEvents.find((e) => e.id === b.eventId || e.slug === b.eventSlug);
            const isConfirmed = b.status === 'CONFIRMED';

            return (
              <div
                key={b.id}
                className="p-5 rounded-2xl bg-[#0d121a] border border-zinc-800/90 hover:border-zinc-700 transition-all flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                {/* Event info */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[10px] text-zinc-500 uppercase">
                      ID: {b.id}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider ${
                        isConfirmed
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {b.status}
                    </span>
                    {b.checkedIn ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                        ✓ Checked-In On Site
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-zinc-800 text-zinc-400 border border-zinc-700">
                        Pending Arrival
                      </span>
                    )}
                  </div>

                  <Link
                    to={`/events/${b.eventSlug}`}
                    className="text-base font-bold text-white hover:text-emerald-400 transition-colors block"
                  >
                    {b.eventTitle}
                  </Link>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <Clock className="size-3.5 text-zinc-500" />
                      <span>Booked: {new Date(b.bookedAt).toLocaleDateString()}</span>
                    </div>
                    {matchedEvent && (
                      <div className="flex items-center gap-1.5">
                        <Calendar className="size-3.5 text-emerald-400" />
                        <span>Event Date: {matchedEvent.startDate}</span>
                      </div>
                    )}
                  </div>

                  {/* Seat Allocation Details */}
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono">
                      <Armchair className="size-3.5 text-emerald-400" />
                      <span className="text-zinc-400">Seats:</span>
                      <strong className="text-white">{b.numberOfSeats}</strong>
                    </div>

                    {b.allocatedSeats && b.allocatedSeats.length > 0 && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-950/40 border border-emerald-800/40 text-xs font-mono text-emerald-300">
                        <span className="text-zinc-400">Assigned:</span>
                        <span>{b.allocatedSeats.join(', ')}</span>
                      </div>
                    )}

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs font-mono">
                      <span className="text-zinc-400">Total:</span>
                      <strong className="text-white">
                        {b.totalAmount === 0 ? 'Free' : `₹${b.totalAmount.toLocaleString()}`}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 self-end md:self-center">
                  <Link
                    to={`/events/${b.eventSlug}`}
                    className="px-3 py-1.5 rounded-xl border border-zinc-700 bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-white transition-colors"
                  >
                    View Details
                  </Link>
                  {isConfirmed && (
                    <button
                      onClick={() => handleCancel(b.id)}
                      className="px-3 py-1.5 rounded-xl border border-rose-900/60 bg-rose-950/30 hover:bg-rose-900/40 text-rose-300 text-xs font-medium transition-colors cursor-pointer"
                    >
                      Cancel Booking
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
