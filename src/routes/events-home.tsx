import React, { useState, useMemo } from 'react';
import { getEventsList } from '@/lib/data/events-data';
import { EventCard } from '@/components/events/event-card';
import { EventMap } from '@/components/events/event-map';
import { CalendarView } from '@/components/events/calendar-view';
import { SuggestEventModal } from '@/components/events/suggest-event-modal';
import { Search, MapPin, Calendar, Filter, Sparkles, Map, Grid, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { EventCategory } from '@/types/events';

const CATEGORIES: { label: string; value: string; icon: string }[] = [
  { label: 'All', value: 'all', icon: '🔥' },
  { label: 'Group Trips', value: 'trips', icon: '🧳' },
  { label: 'Music & Concerts', value: 'music', icon: '🎵' },
  { label: 'Festivals', value: 'festivals', icon: '🪔' },
  { label: 'Sports & Marathons', value: 'sports', icon: '🏃' },
  { label: 'Awareness & Social', value: 'awareness', icon: '❤️' },
  { label: 'Environment', value: 'environment', icon: '🌱' },
  { label: 'Culture & Arts', value: 'culture', icon: '🎭' },
  { label: 'Workshops', value: 'workshops', icon: '🎓' },
  { label: 'Business & Meetups', value: 'business', icon: '💼' },
  { label: 'Photography', value: 'photography', icon: '📸' },
  { label: 'Food Experiences', value: 'food', icon: '🍴' },
  { label: 'Wellness', value: 'wellness', icon: '🧘' },
  { label: 'Auto & Travel', value: 'auto', icon: '🏍️' },
  { label: 'Family', value: 'family', icon: '👨‍👩‍👧' },
  { label: 'Seasonal', value: 'seasonal', icon: '🎄' },
];

export const EventsHomePage: React.FC = () => {
  const [allEvents, setAllEvents] = useState(() => getEventsList());
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDistrict, setSelectedDistrict] = useState('all');
  const [activeView, setActiveView] = useState<'cards' | 'map' | 'calendar'>('cards');
  const [isSuggestModalOpen, setIsSuggestModalOpen] = useState(false);

  React.useEffect(() => {
    const handleEventsChange = () => {
      setAllEvents(getEventsList());
    };
    window.addEventListener('etn_events_updated', handleEventsChange);
    return () => window.removeEventListener('etn_events_updated', handleEventsChange);
  }, []);

  const districts = useMemo(() => {
    const list = Array.from(new Set(allEvents.map((e) => e.district || (e as any).location?.district).filter(Boolean)));
    return ['all', ...list];
  }, [allEvents]);

  const filteredEvents = useMemo(() => {
    return allEvents.filter((e) => {
      const address = e.address || (e as any).location?.address || '';
      const desc = e.shortDescription || e.fullDescription || (e as any).description || '';
      const district = e.district || (e as any).location?.district || '';
      const matchSearch =
        e.title.toLowerCase().includes(search.toLowerCase()) ||
        desc.toLowerCase().includes(search.toLowerCase()) ||
        address.toLowerCase().includes(search.toLowerCase()) ||
        district.toLowerCase().includes(search.toLowerCase());

      const matchCategory = selectedCategory === 'all' || e.category === selectedCategory;
      const matchDistrict = selectedDistrict === 'all' || district === selectedDistrict;

      return matchSearch && matchCategory && matchDistrict;
    });
  }, [allEvents, search, selectedCategory, selectedDistrict]);

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Hero Section */}
      <div className="text-center space-y-4 max-w-3xl mx-auto pt-6">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Sparkles className="size-3.5" />
          <span>EXPLORETN EVENTS PLATFORM</span>
        </span>
        <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
          Discover What's Happening Across <span className="text-emerald-400">Tamil Nadu</span>
        </h1>
        <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
          Find trips, festivals, concerts, marathons, workshops, cultural celebrations, and experiences happening near you.
        </p>
      </div>

      {/* Search & Location Bar */}
      <div className="p-3 rounded-2xl bg-[#0d121a] border border-zinc-800/80 shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 size-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search events, group trips, marathons, or temple festivals..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-10 pr-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="h-10 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-mono focus:outline-none capitalize"
          >
            <option value="all">All Tamil Nadu</option>
            {districts.filter((d) => d !== 'all').map((d) => (
              <option key={d} value={d}>
                📍 {d}
              </option>
            ))}
          </select>

          <Button
            size="sm"
            onClick={() => setIsSuggestModalOpen(true)}
            className="h-10 gap-1.5 font-bold cursor-pointer whitespace-nowrap"
          >
            <Plus className="size-3.5" />
            <span>Suggest Event</span>
          </Button>
        </div>
      </div>

      {/* Category Filter Chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setSelectedCategory(cat.value)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono shrink-0 transition-all cursor-pointer ${
              selectedCategory === cat.value
                ? 'bg-emerald-500 text-black font-bold shadow-md shadow-emerald-500/20'
                : 'bg-[#0d121a] text-zinc-400 hover:text-white border border-zinc-800'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* View Mode Toggle */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
        <div>
          <span className="text-xs font-mono text-zinc-400">
            Showing <strong className="text-white">{filteredEvents.length}</strong> upcoming experiences
          </span>
        </div>

        <div className="flex items-center gap-1 p-1 bg-zinc-900 border border-zinc-800 rounded-xl text-xs font-mono">
          <button
            onClick={() => setActiveView('cards')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeView === 'cards' ? 'bg-emerald-500 text-black font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Grid className="size-3.5" />
            <span>Cards</span>
          </button>
          <button
            onClick={() => setActiveView('map')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeView === 'map' ? 'bg-emerald-500 text-black font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Map className="size-3.5" />
            <span>Map View</span>
          </button>
          <button
            onClick={() => setActiveView('calendar')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeView === 'calendar' ? 'bg-emerald-500 text-black font-bold' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Calendar className="size-3.5" />
            <span>Tamil Calendar</span>
          </button>
        </div>
      </div>

      {/* Content View Switching */}
      {activeView === 'cards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((ev) => (
            <EventCard key={ev.id} event={ev} />
          ))}
        </div>
      )}

      {activeView === 'map' && <EventMap events={filteredEvents} />}

      {activeView === 'calendar' && <CalendarView />}

      {/* Suggest Event Modal */}
      <SuggestEventModal
        isOpen={isSuggestModalOpen}
        onClose={() => setIsSuggestModalOpen(false)}
      />
    </div>
  );
};
