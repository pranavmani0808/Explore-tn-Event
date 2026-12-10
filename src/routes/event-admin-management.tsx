import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Users,
  MapPin,
  Tag,
  Sparkles
} from 'lucide-react';
import { getEventsList, saveEvent, deleteEvent } from '@/lib/data/events-data';
import { ExploreTNEvent, EventCategory, EventAccessType, EventStatus } from '@/types/events';
import { MAIN_SITE } from '@/components/layout/public-nav';

const EMPTY_EVENT: Partial<ExploreTNEvent> = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  category: 'festivals',
  categoryLabel: 'Festival',
  categoryIcon: '🪔',
  accessType: 'FREE',
  status: 'APPROVED',
  startDate: new Date().toISOString().slice(0, 10),
  endDate: '',
  timeText: '10:00 AM onwards',
  locationName: '',
  district: 'Chennai',
  districtSlug: 'chennai',
  latitude: 13.0827,
  longitude: 80.2707,
  address: '',
  isFree: true,
  priceDisplay: 'Free Entry',
  priceNumber: 0,
  currency: 'INR',
  totalCapacity: 100,
  availableSeats: 100,
  attendeesCount: 0,
  coverImage: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&auto=format&fit=crop&q=80',
  isExploreTnVerified: true,
  tags: ['Event', 'Tamil Nadu'],
};

export const EventAdminManagementPage: React.FC = () => {
  const [events, setEvents] = useState<ExploreTNEvent[]>(() => getEventsList());
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentEvent, setCurrentEvent] = useState<Partial<ExploreTNEvent>>(EMPTY_EVENT);
  const [tagInput, setTagInput] = useState('');

  const refreshEvents = () => {
    setEvents(getEventsList());
  };

  useEffect(() => {
    window.addEventListener('etn_events_updated', refreshEvents);
    return () => window.removeEventListener('etn_events_updated', refreshEvents);
  }, []);

  const handleOpenCreate = () => {
    setIsEditing(false);
    setCurrentEvent({
      ...EMPTY_EVENT,
      id: `evt-${Date.now()}`,
      slug: `custom-event-${Date.now().toString().slice(-4)}`
    });
    setTagInput('Event, Tamil Nadu');
    setModalOpen(true);
  };

  const handleOpenEdit = (ev: ExploreTNEvent) => {
    setIsEditing(true);
    setCurrentEvent({ ...ev });
    setTagInput((ev.tags || []).join(', '));
    setModalOpen(true);
  };

  const handleDelete = (ev: ExploreTNEvent) => {
    if (window.confirm(`Are you sure you want to remove the event "${ev.title}"?`)) {
      deleteEvent(ev.id);
      refreshEvents();
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentEvent.title || !currentEvent.startDate) {
      alert('Title and Start Date are required');
      return;
    }

    const cleanSlug =
      currentEvent.slug ||
      currentEvent.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

    const tagsArray = tagInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const fullEvent: ExploreTNEvent = {
      id: currentEvent.id || `evt-${Date.now()}`,
      slug: cleanSlug,
      title: currentEvent.title || '',
      shortDescription: currentEvent.shortDescription || currentEvent.fullDescription?.slice(0, 120) || '',
      fullDescription: currentEvent.fullDescription || currentEvent.shortDescription || '',
      category: (currentEvent.category as EventCategory) || 'festivals',
      categoryLabel: currentEvent.categoryLabel || currentEvent.category || 'Event',
      categoryIcon: currentEvent.categoryIcon || '📅',
      accessType: (currentEvent.accessType as EventAccessType) || 'FREE',
      status: (currentEvent.status as EventStatus) || 'APPROVED',
      startDate: currentEvent.startDate || '',
      endDate: currentEvent.endDate || undefined,
      timeText: currentEvent.timeText || '10:00 AM onwards',
      isAllDay: currentEvent.isAllDay,
      locationName: currentEvent.locationName || currentEvent.district || 'Tamil Nadu',
      district: currentEvent.district || 'Chennai',
      districtSlug: (currentEvent.district || 'chennai').toLowerCase().replace(/\s+/g, '-'),
      destinationPlaceSlug: currentEvent.destinationPlaceSlug,
      latitude: Number(currentEvent.latitude) || 13.0827,
      longitude: Number(currentEvent.longitude) || 80.2707,
      address: currentEvent.address || currentEvent.district || 'Tamil Nadu',
      isFree: !!currentEvent.isFree,
      priceDisplay: currentEvent.isFree ? 'Free Entry' : `₹${currentEvent.priceNumber || 0}`,
      priceNumber: currentEvent.isFree ? 0 : Number(currentEvent.priceNumber) || 0,
      currency: 'INR',
      totalCapacity: Number(currentEvent.totalCapacity) || 100,
      availableSeats: Number(currentEvent.availableSeats) || 100,
      attendeesCount: Number(currentEvent.attendeesCount) || 0,
      coverImage:
        currentEvent.coverImage ||
        'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?w=1200&auto=format&fit=crop&q=80',
      organizer: currentEvent.organizer || {
        id: 'org-exploretn-official',
        name: 'ExploreTN Events Board',
        slug: 'exploretn-official',
        logo: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=200&auto=format&fit=crop&q=80',
        description: 'Verified administrator and organizer on ExploreTN ecosystem.',
        verified: true,
      },
      isExploreTnVerified: true,
      tags: tagsArray,
      featured: currentEvent.featured,
    };

    saveEvent(fullEvent);
    setModalOpen(false);
    refreshEvents();
  };

  const filteredEvents = events.filter((e) => {
    const matchCat = selectedCategory === 'all' || e.category === selectedCategory;
    const matchSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.district.toLowerCase().includes(search.toLowerCase()) ||
      e.address.toLowerCase().includes(search.toLowerCase()) ||
      e.id.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="pt-24 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CalendarDays className="size-5" />
            </span>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Event Management Console
              </h1>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Add, modify, and manage event details, seat capacity, status, and tickets
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/attendees"
            className="px-3.5 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 hover:text-white font-mono flex items-center gap-1.5"
          >
            <Users className="size-3.5 text-cyan-400" />
            <span>Manage Attendees & Seats</span>
          </Link>
          <button
            onClick={handleOpenCreate}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-black font-bold text-xs hover:bg-emerald-400 transition-colors flex items-center gap-1.5 cursor-pointer shadow-lg shadow-emerald-500/20"
          >
            <Plus className="size-4" />
            <span>Add New Event</span>
          </button>
        </div>
      </div>

      {/* Search & Filters */}
      <div className="p-4 rounded-2xl bg-[#ffffff] border border-zinc-800 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-2.5 size-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search events by title, district, venue, or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-300 font-mono focus:outline-none capitalize"
          >
            <option value="all">All Categories</option>
            <option value="festivals">Festivals</option>
            <option value="trips">Group Trips</option>
            <option value="music">Music & Concerts</option>
            <option value="sports">Sports & Marathons</option>
            <option value="culture">Culture & Arts</option>
            <option value="workshops">Workshops</option>
            <option value="awareness">Awareness & Social</option>
            <option value="food">Food Experiences</option>
          </select>
          <span className="text-xs font-mono text-zinc-400 whitespace-nowrap">
            <strong>{filteredEvents.length}</strong> events
          </span>
        </div>
      </div>

      {/* Events Table */}
      <div className="rounded-2xl bg-[#ffffff] border border-zinc-800 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-zinc-900/80 border-b border-zinc-800 text-[10px] font-mono uppercase text-zinc-400">
              <tr>
                <th className="px-4 py-3">Event Details</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Date & Location</th>
                <th className="px-4 py-3">Capacity & Pricing</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredEvents.map((ev) => (
                <tr key={ev.id} className="hover:bg-zinc-900/40 transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <img
                        src={ev.coverImage}
                        alt={ev.title}
                        className="size-12 rounded-xl object-cover border border-zinc-800 shrink-0"
                      />
                      <div>
                        <div className="font-bold text-white line-clamp-1">{ev.title}</div>
                        <div className="text-[11px] font-mono text-zinc-400 line-clamp-1">
                          /{ev.slug}
                        </div>
                        <div className="text-[10px] text-zinc-500 mt-0.5">
                          ID: {ev.id}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-3.5">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-zinc-800 text-emerald-400 border border-zinc-700">
                      {ev.category}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 font-mono">
                    <div className="text-zinc-300 font-bold">{ev.startDate}</div>
                    <div className="text-[11px] text-zinc-500">📍 {ev.district}</div>
                  </td>

                  <td className="px-4 py-3.5 font-mono">
                    <div className="text-white font-bold">{ev.priceDisplay}</div>
                    <div className="text-[11px] text-zinc-400">
                      Seats: {ev.availableSeats ?? '—'} / {ev.totalCapacity ?? '—'}
                    </div>
                  </td>

                  <td className="px-4 py-3.5 font-mono">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        ev.status === 'APPROVED'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </td>

                  <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                    <a
                      href={`${MAIN_SITE}/events/${ev.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 inline-block transition-colors"
                      title="View Public Page"
                    >
                      <ExternalLink className="size-3.5" />
                    </a>
                    <button
                      onClick={() => handleOpenEdit(ev)}
                      className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 inline-block transition-colors cursor-pointer"
                      title="Edit Event"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(ev)}
                      className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/50 text-rose-400 inline-block transition-colors cursor-pointer"
                      title="Delete Event"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-2xl bg-[#ffffff] border border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-white">
                {isEditing ? `Edit Event: ${currentEvent.title}` : 'Add New Event Details'}
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-zinc-500 hover:text-white">
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Coimbatore Tech & IoT Summit"
                    value={currentEvent.title || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, title: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    URL Slug
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. coimbatore-tech-summit"
                    value={currentEvent.slug || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, slug: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Category *
                  </label>
                  <select
                    value={currentEvent.category || 'festivals'}
                    onChange={(e) =>
                      setCurrentEvent({
                        ...currentEvent,
                        category: e.target.value as EventCategory,
                        categoryLabel: e.target.options[e.target.selectedIndex].text
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none capitalize"
                  >
                    <option value="festivals">Festivals</option>
                    <option value="trips">Group Trips</option>
                    <option value="music">Music & Concerts</option>
                    <option value="sports">Sports & Marathons</option>
                    <option value="culture">Culture & Arts</option>
                    <option value="workshops">Workshops</option>
                    <option value="awareness">Awareness & Social</option>
                    <option value="food">Food Experiences</option>
                    <option value="business">Business & Tech</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={currentEvent.startDate || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, startDate: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    End Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={currentEvent.endDate || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, endDate: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    District *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Madurai, Coimbatore, Chennai"
                    value={currentEvent.district || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, district: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Time Description
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. 06:00 AM Departure or 6:00 PM onwards"
                    value={currentEvent.timeText || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, timeText: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Venue / Full Address *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CODISSIA Trade Fair Complex, Avinashi Road, Coimbatore"
                    value={currentEvent.address || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, address: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Admission Type
                  </label>
                  <div className="flex items-center gap-4 h-9">
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={currentEvent.isFree || false}
                        onChange={(e) =>
                          setCurrentEvent({
                            ...currentEvent,
                            isFree: e.target.checked,
                            priceDisplay: e.target.checked ? 'Free Entry' : `₹${currentEvent.priceNumber || 0}`
                          })
                        }
                        className="rounded"
                      />
                      <span className="text-zinc-300">Free Entry</span>
                    </label>
                  </div>
                </div>

                {!currentEvent.isFree && (
                  <div>
                    <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                      Ticket Price (₹)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={currentEvent.priceNumber || 0}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setCurrentEvent({
                          ...currentEvent,
                          priceNumber: val,
                          priceDisplay: `₹${val.toLocaleString()}`
                        });
                      }}
                      className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Total Seat Capacity
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={currentEvent.totalCapacity || 100}
                    onChange={(e) =>
                      setCurrentEvent({
                        ...currentEvent,
                        totalCapacity: Number(e.target.value),
                        availableSeats: Number(e.target.value)
                      })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Available Seats
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={currentEvent.availableSeats || 100}
                    onChange={(e) =>
                      setCurrentEvent({ ...currentEvent, availableSeats: Number(e.target.value) })
                    }
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Cover Image URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={currentEvent.coverImage || ''}
                    onChange={(e) => setCurrentEvent({ ...currentEvent, coverImage: e.target.value })}
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Short Description *
                  </label>
                  <textarea
                    rows={2}
                    required
                    placeholder="Brief 1-2 sentence overview of the experience..."
                    value={currentEvent.shortDescription || ''}
                    onChange={(e) =>
                      setCurrentEvent({ ...currentEvent, shortDescription: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Full Description / Itinerary Details
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Complete detailed writeup, schedule breakdown, or sacred heritage context..."
                    value={currentEvent.fullDescription || ''}
                    onChange={(e) =>
                      setCurrentEvent({ ...currentEvent, fullDescription: e.target.value })
                    }
                    className="w-full p-2.5 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[10px] font-mono uppercase text-zinc-400 font-bold mb-1">
                    Tags (Comma separated)
                  </label>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Festival, Culture, Temple, Music"
                    className="w-full h-9 px-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-zinc-800 text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-500 text-black font-bold hover:bg-emerald-400 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  {isEditing ? 'Save Changes' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
