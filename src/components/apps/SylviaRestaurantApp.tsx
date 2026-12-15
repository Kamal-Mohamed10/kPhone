'use client';

import React, { useState } from 'react';
import { Calendar, Users, MapPin, Utensils, CheckCircle2, Clock } from 'lucide-react';

interface EventItem {
  id: string;
  title: string;
  date: string;
  time: string;
  room: string;
  description: string;
  seatsRemaining: number;
}

interface Reservation {
  id: string;
  eventTitle: string;
  guestName: string;
  partySize: number;
  time: string;
  notes: string;
}

const EVENTS: EventItem[] = [
  {
    id: 'gospel-brunch',
    title: 'Sunday Gospel Brunch & Soul Classics',
    date: 'Sun, Dec 21',
    time: '11:30 AM – 3:00 PM',
    room: 'Main Harlem Dining Room',
    description: 'Live Harlem gospel choir paired with Sylvia’s world-famous fried chicken, waffles, and candied yams.',
    seatsRemaining: 14,
  },
  {
    id: 'jazz-supper',
    title: 'Lenox Ave Live Jazz Supper Club',
    date: 'Fri, Dec 26',
    time: '7:00 PM – 10:30 PM',
    room: 'The Also-Ran Lounge',
    description: 'Intimate acoustic quartet evening featuring braised short ribs, collard greens, and peach cobbler.',
    seatsRemaining: 9,
  },
  {
    id: 'nye-celebration',
    title: 'New Year’s Eve Heritage Tasting Menu',
    date: 'Wed, Dec 31',
    time: '8:30 PM – 12:30 AM',
    room: 'Grand Banquet Hall',
    description: 'Four-course Southern hospitality tasting menu with midnight toast and live saxophone ensemble.',
    seatsRemaining: 22,
  },
];

export default function SylviaRestaurantApp() {
  const [viewMode, setViewMode] = useState<'pinboard' | 'agenda'>('pinboard');
  const [selectedEvent, setSelectedEvent] = useState<EventItem>(EVENTS[0]);
  const [guestName, setGuestName] = useState('');
  const [partySize, setPartySize] = useState(4);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [reservations, setReservations] = useState<Reservation[]>([
    {
      id: 'RES-8842',
      eventTitle: 'Sunday Gospel Brunch & Soul Classics',
      guestName: 'Marcus Vance',
      partySize: 4,
      time: 'Sun, Dec 21 • 11:30 AM',
      notes: 'Window booth preferred',
    },
  ]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    if (guestName.trim().length < 2) {
      setError('Please enter a guest name (minimum 2 characters).');
      return;
    }
    if (partySize < 1 || partySize > selectedEvent.seatsRemaining) {
      setError(`Party size must be between 1 and ${selectedEvent.seatsRemaining} available seats.`);
      return;
    }
    setError('');
    const newRes: Reservation = {
      id: `RES-${Math.floor(1000 + Math.random() * 8999)}`,
      eventTitle: selectedEvent.title,
      guestName: guestName.trim(),
      partySize,
      time: `${selectedEvent.date} • ${selectedEvent.time.split('–')[0].trim()}`,
      notes: notes.trim() || 'Standard dining room seating',
    };
    setReservations((prev) => [newRes, ...prev]);
    setGuestName('');
    setNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Venue Banner */}
      <div className="rounded-2xl border border-rose-500/25 bg-gradient-to-r from-rose-950/70 via-slate-900 to-amber-950/50 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
            <Utensils className="h-3.5 w-3.5" />
            328 Malcolm X Blvd, Harlem NYC
          </div>
          <h2 className="text-xl font-black text-white">Sylvia&apos;s Events &amp; Table Reservations</h2>
          <p className="text-xs text-slate-300">
            Select an upcoming Harlem dining event and book a validated party-size table reservation.
          </p>
        </div>
        <div className="flex rounded-full border border-white/10 bg-black/40 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('pinboard')}
            className={`rounded-full px-3 py-1 transition-colors ${
              viewMode === 'pinboard' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Pinboard
          </button>
          <button
            type="button"
            onClick={() => setViewMode('agenda')}
            className={`rounded-full px-3 py-1 transition-colors ${
              viewMode === 'agenda' ? 'bg-rose-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Agenda
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Events List */}
        <div className={`lg:col-span-3 ${viewMode === 'pinboard' ? 'grid gap-4 sm:grid-cols-2' : 'space-y-3'}`}>
          {EVENTS.map((ev) => {
            const isSelected = selectedEvent.id === ev.id;
            return (
              <div
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                  isSelected
                    ? 'border-rose-500 bg-rose-950/30 shadow-lg'
                    : 'border-white/10 bg-slate-900/60 hover:border-white/25'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] font-bold text-rose-300">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" /> {ev.date}
                  </span>
                  <span className="rounded-full bg-white/10 px-2 py-0.5 text-slate-200">
                    {ev.seatsRemaining} seats left
                  </span>
                </div>
                <h3 className="mt-2 text-sm font-bold text-white">{ev.title}</h3>
                <p className="mt-1 text-xs text-slate-300 leading-relaxed">{ev.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-slate-400 pt-2 border-t border-white/10">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {ev.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {ev.room}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Reservation Form + Confirmed Bookings */}
        <div className="lg:col-span-2 space-y-4">
          <form
            onSubmit={handleBook}
            className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-3.5"
          >
            <h3 className="text-sm font-bold text-white">Reserve: {selectedEvent.title}</h3>
            {error && (
              <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </p>
            )}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Guest Full Name</label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Jordan Ellis"
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
                <span>Party Size</span>
                <span className="text-rose-400 font-bold">{partySize} Guests</span>
              </label>
              <input
                type="range"
                min={1}
                max={10}
                value={partySize}
                onChange={(e) => setPartySize(Number(e.target.value))}
                className="w-full accent-rose-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Seating / Dietary Notes</label>
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Birthday celebration, high chair, etc."
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none focus:border-rose-400"
              />
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-500 active:scale-[0.99] transition-all"
            >
              Confirm Table Reservation
            </button>
          </form>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 space-y-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Confirmed Bookings ({reservations.length})
            </h4>
            {reservations.map((r) => (
              <div key={r.id} className="rounded-xl border border-white/10 bg-black/40 p-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {r.guestName}
                  </span>
                  <span className="font-mono text-[11px] text-rose-300">{r.id}</span>
                </div>
                <p className="text-slate-300">{r.eventTitle}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span>{r.time}</span>
                  <span className="flex items-center gap-1">
                    <Users className="h-3 w-3" /> Party of {r.partySize}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
