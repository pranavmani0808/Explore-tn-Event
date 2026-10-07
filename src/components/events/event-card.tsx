import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Heart, Users, ArrowRight, Sparkles } from 'lucide-react';
import { ExploreTNEvent } from '@/types/events';
import { isEventSavedByUser, saveEventToUser, removeSavedEvent } from '@/lib/state/events-state-manager';

interface EventCardProps {
  event: ExploreTNEvent;
}

export const EventCard: React.FC<EventCardProps> = ({ event }) => {
  const [isSaved, setIsSaved] = useState(() => isEventSavedByUser(event.id));

  const toggleSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isSaved) {
      removeSavedEvent(event.id);
      setIsSaved(false);
    } else {
      saveEventToUser(event.id);
      setIsSaved(true);
    }
  };

  const getPriceLabel = () => {
    if (event.isFree) return 'Free Celebration';
    if (event.price) return `₹${event.price.toLocaleString()}`;
    return 'Free Entry';
  };

  const getCtaLabel = () => {
    if (event.category === 'trips') return 'Join Trip';
    if (event.category === 'festivals') return 'Explore Festival';
    if (event.ticketRequired) return 'Get Tickets';
    if (event.registrationRequired) return 'Register';
    return 'View Event';
  };

  return (
    <Link
      to={`/events/${event.slug}`}
      className="group flex flex-col rounded-2xl bg-[#0d121a] border border-zinc-800/80 hover:border-emerald-500/40 transition-all overflow-hidden shadow-lg hover:shadow-emerald-500/5"
    >
      {/* Cover Image */}
      <div className="relative h-48 w-full overflow-hidden bg-zinc-900">
        <img
          src={event.coverImage}
          alt={event.title}
          className="size-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d121a] via-transparent to-black/30" />

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-black/60 backdrop-blur-md text-emerald-400 border border-emerald-500/30">
            {event.category}
          </span>
        </div>

        {/* Bookmark Button */}
        <button
          onClick={toggleSave}
          className="absolute top-3 right-3 p-2 rounded-full bg-black/60 backdrop-blur-md text-zinc-300 hover:text-rose-400 transition-colors border border-zinc-700/60"
          title={isSaved ? 'Remove from Saved' : 'Save Event'}
        >
          <Heart className={`size-3.5 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} />
        </button>

        {/* Group trip seat counter */}
        {event.groupTripDetails && (
          <div className="absolute bottom-2.5 left-3">
            <span className="px-2 py-0.5 rounded-md text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
              {event.groupTripDetails.availableSeats} of {event.groupTripDetails.totalSeats} seats open
            </span>
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-white text-sm group-hover:text-emerald-400 transition-colors line-clamp-1">
            {event.title}
          </h3>
          <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
            {event.shortDescription || event.description}
          </p>
        </div>

        {/* Meta: Location & Date */}
        <div className="space-y-1.5 font-mono text-[11px] text-zinc-400">
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5 text-zinc-500" />
            <span>{event.startDate}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <MapPin className="size-3.5 text-zinc-500 shrink-0" />
            <span className="truncate">{event.address || event.district || (event as any).location?.address || (event as any).location?.district}</span>
          </div>
        </div>

        {/* Footer: Price & CTA */}
        <div className="pt-3 border-t border-zinc-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono text-zinc-500 uppercase block">Admission</span>
            <span className="text-xs font-bold text-white font-mono">{getPriceLabel()}</span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400 group-hover:translate-x-0.5 transition-transform">
            <span>{getCtaLabel()}</span>
            <ArrowRight className="size-3" />
          </span>
        </div>
      </div>
    </Link>
  );
};
