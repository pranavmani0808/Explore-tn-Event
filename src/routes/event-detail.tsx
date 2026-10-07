import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getEventBySlug, getEventsList } from '@/lib/data/events-data';
import {
  Calendar,
  MapPin,
  Heart,
  Share2,
  Users,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  ShieldCheck,
  Building,
  Clock,
  ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { saveUserBooking, isEventSavedByUser, saveEventToUser, removeSavedEvent } from '@/lib/state/events-state-manager';

export const EventDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const event = getEventBySlug(slug || '');

  const [isSaved, setIsSaved] = useState(() => (event ? isEventSavedByUser(event.id) : false));
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Booking Form State
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [ticketsCount, setTicketsCount] = useState(1);

  if (!event) {
    return (
      <div className="pt-32 pb-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-white">Experience Not Found</h2>
        <p className="text-xs text-zinc-400 font-mono">The requested event slug does not exist in the ExploreTN registry.</p>
        <Link to="/events" className="inline-block px-4 py-2 bg-emerald-500 text-black font-bold text-xs rounded-xl">
          Back to Events Discovery
        </Link>
      </div>
    );
  }

  const handleBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const eventPrice = event.priceNumber || (event as any).price || 0;
    const bookingId = `bk-${Date.now().toString().slice(-6)}`;
    
    // Auto generate allocated seat labels
    const allocated: string[] = [];
    const seatPrefix = event.category === 'trips' ? 'Trip Seat' : 'Pass';
    for (let i = 1; i <= ticketsCount; i++) {
      allocated.push(`${seatPrefix} #${Math.floor(Math.random() * 40) + 1}`);
    }

    saveUserBooking({
      id: bookingId,
      eventId: event.id,
      eventTitle: event.title,
      eventSlug: event.slug,
      userId: `guest-${Date.now()}`,
      userName,
      userEmail,
      userPhone,
      bookingType: event.category === 'trips' ? 'TRIP_SEAT' : event.isFree ? 'REGISTRATION' : 'TICKET',
      numberOfSeats: ticketsCount,
      allocatedSeats: allocated,
      totalAmount: event.isFree ? 0 : eventPrice * ticketsCount,
      bookedAt: new Date().toISOString(),
      status: 'CONFIRMED',
      checkedIn: false,
    });
    setBookingSuccess(true);
    setTimeout(() => {
      setBookingSuccess(false);
      setBookingModalOpen(false);
    }, 2000);
  };

  const toggleSave = () => {
    if (isSaved) {
      removeSavedEvent(event.id);
      setIsSaved(false);
    } else {
      saveEventToUser(event.id);
      setIsSaved(true);
    }
  };

  const getPrimaryCta = () => {
    if (event.category === 'trips') return 'Join Group Trip';
    if (event.category === 'festivals') return 'Explore Sacred Itinerary';
    if (event.ticketRequired) return 'Book Tickets';
    if (event.registrationRequired) return 'Register Free';
    return 'Register Participation';
  };

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto space-y-8 font-sans">
      {/* Back Button */}
      <Link to="/events" className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white font-mono">
        <ArrowLeft className="size-3.5" />
        <span>Back to Events Discovery</span>
      </Link>

      {/* Hero Cover Card */}
      <div className="relative rounded-3xl overflow-hidden border border-zinc-800 bg-[#0d121a]">
        <div className="h-72 sm:h-96 w-full relative">
          <img src={event.coverImage} alt={event.title} className="size-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0d121a] via-[#0d121a]/40 to-transparent" />
        </div>

        <div className="p-6 sm:p-8 relative -mt-20 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-emerald-500 text-black">
              {event.category}
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-mono text-zinc-300 bg-black/60 border border-zinc-700">
              {event.isFree ? 'Free Event' : `₹${event.price?.toLocaleString()}`}
            </span>
            {event.groupTripDetails && (
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-teal-500/20 text-teal-300 border border-teal-500/30">
                {event.groupTripDetails.availableSeats} Seats Available
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">{event.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-zinc-400">
            <div className="flex items-center gap-1.5">
              <Calendar className="size-4 text-emerald-400" />
              <span>{event.startDate} {event.endDate ? `– ${event.endDate}` : ''}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="size-4 text-emerald-400" />
              <span>{event.location?.address}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Split Details Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column (8 cols): Description, Schedule, Activities */}
        <div className="lg:col-span-8 space-y-6">
          {/* Overview */}
          <div className="p-6 rounded-2xl bg-[#0d121a] border border-zinc-800/80 space-y-3">
            <h2 className="text-base font-bold text-white">Experience Overview</h2>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed whitespace-pre-line">
              {event.description}
            </p>
          </div>

          {/* Group Trip Itinerary breakdown */}
          {event.groupTripDetails?.itinerary && (
            <div className="p-6 rounded-2xl bg-[#0d121a] border border-zinc-800/80 space-y-4">
              <h2 className="text-base font-bold text-white">Day-by-Day Expedition Itinerary</h2>
              <div className="space-y-3">
                {event.groupTripDetails.itinerary.map((day) => (
                  <div key={day.dayNumber} className="p-3.5 rounded-xl bg-zinc-900 border border-zinc-800 space-y-1">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-emerald-400">
                      <span>Day {day.dayNumber}</span>
                      <span>{day.title}</span>
                    </div>
                    <p className="text-xs text-zinc-300">{day.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Festival Lore & Rituals */}
          {event.festivalDetails && (
            <div className="p-6 rounded-2xl bg-[#0d121a] border border-zinc-800/80 space-y-4">
              <h2 className="text-base font-bold text-white">Cultural Heritage & Sacred Lore</h2>
              <p className="text-xs text-zinc-300 leading-relaxed">{event.festivalDetails.history}</p>
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-mono text-zinc-400 uppercase font-bold">Key Rituals & Timings:</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {event.festivalDetails.ritualSchedule?.map((rit, idx) => (
                    <div key={idx} className="p-2.5 rounded-lg bg-zinc-900 border border-zinc-800 text-xs font-mono">
                      <span className="text-emerald-400 block font-bold">{rit.ritual}</span>
                      <span className="text-zinc-400">{rit.timing} · {rit.location}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column (4 cols): Booking & Organizer Card */}
        <div className="lg:col-span-4 space-y-6">
          {/* Booking Card */}
          <div className="p-6 rounded-2xl bg-[#0d121a] border border-zinc-800/80 space-y-4 sticky top-24">
            <div>
              <span className="text-[10px] font-mono uppercase text-zinc-500 block">Admission Fee</span>
              <div className="text-2xl font-bold text-white font-mono mt-0.5">
                {event.isFree ? 'Free Admission' : `₹${event.price?.toLocaleString()}`}
              </div>
            </div>

            <Button
              size="lg"
              onClick={() => setBookingModalOpen(true)}
              className="w-full text-xs font-bold"
            >
              {getPrimaryCta()}
            </Button>

            <div className="flex items-center gap-2">
              <button
                onClick={toggleSave}
                className="flex-1 py-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-zinc-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Heart className={`size-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  alert('Event link copied to clipboard!');
                }}
                className="p-2.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 transition-colors cursor-pointer"
                title="Share Experience"
              >
                <Share2 className="size-4" />
              </button>
            </div>

            {/* Organizer Profile Card */}
            {event.organizer && (
              <div className="pt-4 border-t border-zinc-800 space-y-3">
                <span className="text-[10px] font-mono uppercase text-zinc-500 block">Host & Curation</span>
                <div className="flex items-center gap-3">
                  <img src={event.organizer.logo} alt={event.organizer.name} className="size-10 rounded-xl object-cover" />
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="font-bold text-white text-xs">{event.organizer.name}</span>
                      <CheckCircle2 className="size-3 text-emerald-400" />
                    </div>
                    <p className="text-[10px] text-zinc-400 font-mono">Verified Event Host</p>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400 leading-relaxed">{event.organizer.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      {bookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[#0d121a] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white">Reserve Your Participation</h3>
            {bookingSuccess ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="size-10 text-emerald-400 mx-auto" />
                <p className="text-sm font-bold text-white">Registration Confirmed!</p>
                <p className="text-xs text-zinc-400 font-mono">
                  Your details have been registered for {event.title}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="space-y-3 text-xs">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Explorer Name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="you@email.com"
                    value={userEmail}
                    onChange={(e) => setUserEmail(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">Mobile / WhatsApp Number</label>
                  <input
                    type="tel"
                    placeholder="+91 98401 XXXXX"
                    value={userPhone}
                    onChange={(e) => setUserPhone(e.target.value)}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {!event.isFree && (
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">Number of Seats / Tickets</label>
                    <input
                      type="number"
                      min={1}
                      max={10}
                      value={ticketsCount}
                      onChange={(e) => setTicketsCount(parseInt(e.target.value) || 1)}
                      className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2 border-t border-zinc-800">
                  <Button type="button" variant="outline" size="sm" onClick={() => setBookingModalOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" size="sm">
                    Confirm Participation
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
