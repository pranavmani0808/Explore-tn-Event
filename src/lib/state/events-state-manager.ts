import { ExploreTNEvent } from "../../types/events";

export interface EventBooking {
  id: string;
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone?: string;
  bookingType: "TRIP_SEAT" | "TICKET" | "REGISTRATION";
  numberOfSeats: number;
  allocatedSeats?: string[]; // e.g. ["Row A - Seat 4", "Row A - Seat 5"]
  totalAmount: number;
  bookedAt: string;
  status: "CONFIRMED" | "CANCELLED" | "PENDING";
  checkedIn?: boolean;
  checkedInAt?: string;
  emergencyContact?: string;
  notes?: string;
}

export interface SuggestedFestivalSubmission {
  id: string;
  festivalName: string;
  district: string;
  location: string;
  typicalMonth: string;
  description: string;
  culturalSignificance?: string;
  photoUrl?: string;
  officialSource?: string;
  submitterName: string;
  submitterEmail: string;
  submittedAt: string;
  status: "PENDING_REVIEW" | "APPROVED" | "REJECTED";
}

const DEFAULT_SEED_BOOKINGS: EventBooking[] = [
  {
    id: "bk-101",
    eventId: "evt-kodai-weekend-trip",
    eventTitle: "Kodaikanal Weekend Escape",
    eventSlug: "kodaikanal-weekend-escape",
    userId: "usr-arun",
    userName: "Arun Kumar",
    userEmail: "arun.k@exploretn.dev",
    userPhone: "+91 98401 22345",
    bookingType: "TRIP_SEAT",
    numberOfSeats: 2,
    allocatedSeats: ["Van Seat #04 (Window)", "Van Seat #05"],
    totalAmount: 6998,
    bookedAt: "2026-10-01T10:30:00.000Z",
    status: "CONFIRMED",
    checkedIn: true,
    checkedInAt: "2026-10-01T10:35:00.000Z",
    notes: "Vegetarian breakfast requested"
  },
  {
    id: "bk-102",
    eventId: "evt-chennai-indie-night",
    eventTitle: "Chennai Indie Music Night",
    eventSlug: "chennai-indie-music-night",
    userId: "usr-priya",
    userName: "Priya Sundaram",
    userEmail: "priya.s@chennaisound.in",
    userPhone: "+91 94440 98765",
    bookingType: "TICKET",
    numberOfSeats: 1,
    allocatedSeats: ["VIP Stage Front #12"],
    totalAmount: 499,
    bookedAt: "2026-10-04T15:20:00.000Z",
    status: "CONFIRMED",
    checkedIn: false
  },
  {
    id: "bk-103",
    eventId: "evt-madurai-chithirai",
    eventTitle: "Madurai Chithirai Festival (சித்திரை திருவிழா)",
    eventSlug: "madurai-chithirai-festival",
    userId: "usr-karthik",
    userName: "Karthik Raja",
    userEmail: "karthik.raja@maduraiculture.org",
    userPhone: "+91 97890 11223",
    bookingType: "REGISTRATION",
    numberOfSeats: 1,
    allocatedSeats: ["Pandal Entry Pass #88"],
    totalAmount: 0,
    bookedAt: "2026-10-05T09:15:00.000Z",
    status: "CONFIRMED",
    checkedIn: true,
    checkedInAt: "2026-10-07T08:00:00.000Z"
  }
];

export function getSavedEventIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("etn_saved_events");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveEventToUser(eventId: string) {
  if (typeof window === "undefined") return;
  const current = getSavedEventIds();
  if (current.includes(eventId)) return;
  const updated = [eventId, ...current];
  localStorage.setItem("etn_saved_events", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_saved_events_updated", { detail: updated }));
}

export function removeSavedEvent(eventId: string) {
  if (typeof window === "undefined") return;
  const current = getSavedEventIds();
  const updated = current.filter((id) => id !== eventId);
  localStorage.setItem("etn_saved_events", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_saved_events_updated", { detail: updated }));
}

export function getUserBookings(): EventBooking[] {
  if (typeof window === "undefined") return DEFAULT_SEED_BOOKINGS;
  try {
    const raw = localStorage.getItem("etn_user_event_bookings");
    if (!raw) {
      localStorage.setItem("etn_user_event_bookings", JSON.stringify(DEFAULT_SEED_BOOKINGS));
      return DEFAULT_SEED_BOOKINGS;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_SEED_BOOKINGS;
  }
}

export function saveUserBooking(booking: EventBooking) {
  if (typeof window === "undefined") return;
  const current = getUserBookings();
  const updated = [booking, ...current.filter((b) => b.id !== booking.id)];
  localStorage.setItem("etn_user_event_bookings", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_event_bookings_updated", { detail: updated }));
}

export function updateBookingStatus(bookingId: string, status: "CONFIRMED" | "CANCELLED" | "PENDING") {
  if (typeof window === "undefined") return;
  const current = getUserBookings();
  const updated = current.map((b) => (b.id === bookingId ? { ...b, status } : b));
  localStorage.setItem("etn_user_event_bookings", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_event_bookings_updated", { detail: updated }));
}

export function toggleCheckIn(bookingId: string) {
  if (typeof window === "undefined") return;
  const current = getUserBookings();
  const updated = current.map((b) => {
    if (b.id === bookingId) {
      const checkedIn = !b.checkedIn;
      return {
        ...b,
        checkedIn,
        checkedInAt: checkedIn ? new Date().toISOString() : undefined
      };
    }
    return b;
  });
  localStorage.setItem("etn_user_event_bookings", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_event_bookings_updated", { detail: updated }));
}

export function allocateSeats(bookingId: string, allocatedSeats: string[]) {
  if (typeof window === "undefined") return;
  const current = getUserBookings();
  const updated = current.map((b) => (b.id === bookingId ? { ...b, allocatedSeats } : b));
  localStorage.setItem("etn_user_event_bookings", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_event_bookings_updated", { detail: updated }));
}

export function getCommunityFestivalSuggestions(): SuggestedFestivalSubmission[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("etn_festival_suggestions");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export function saveFestivalSuggestion(submission: SuggestedFestivalSubmission) {
  if (typeof window === "undefined") return;
  const current = getCommunityFestivalSuggestions();
  const updated = [submission, ...current];
  localStorage.setItem("etn_festival_suggestions", JSON.stringify(updated));
  window.dispatchEvent(new CustomEvent("etn_festival_suggestions_updated", { detail: updated }));
}

export function isEventSavedByUser(eventId: string): boolean {
  return getSavedEventIds().includes(eventId);
}
