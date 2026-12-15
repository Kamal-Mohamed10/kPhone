'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface SylviaEvent {
  id: string;
  slug: string;
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  startTime: string;
  endTime: string | null;
  dayLabel: string;
  recurrenceType: string;
  recurring: boolean;
  imageUrl: string;
}

const SEED_EVENTS: SylviaEvent[] = [
  {
    id: '3446982',
    slug: 'gospel-brunch',
    title: 'Sylvia’s World Famous Gospel Brunch - Live Gospel Music',
    description:
      'Sunday Gospel Brunch in Harlem is one of the best ways to spend a Sunday! Enjoy uplifting live gospel music (1st & 2nd Sundays: Antoine Dolberry · 3rd Sundays: The Deborah Newallo Experience · 4th & 5th Sundays: Daria Jones) and legendary soul food.',
    startDate: '2026-08-09',
    endDate: '2027-02-28',
    startTime: '12:30 PM',
    endTime: '4:00 PM',
    dayLabel: 'Every Sunday · Starting August 9th',
    recurrenceType: 'Every',
    recurring: true,
    imageUrl: 'https://static.spotapps.co/spots/bc/26377939864ab69c65279c665258eb/w926',
  },
  {
    id: '2245906',
    slug: 'national-drink-beer-day',
    title: 'National Drink Beer Day',
    description: 'Join us for National Drink Beer Day on Sept 28th and try one of our many craft brews!',
    startDate: '2026-09-28',
    endDate: null,
    startTime: '11:00 AM',
    endTime: '8:00 PM',
    dayLabel: 'Monday September 28th',
    recurrenceType: 'Does not Repeat',
    recurring: false,
    imageUrl: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=926&q=80',
  },
  {
    id: '2297235',
    slug: 'national-dessert-day',
    title: 'National Dessert Day',
    description: 'Indulge in dinner and a dessert on National Dessert Day!',
    startDate: '2026-10-14',
    endDate: null,
    startTime: '11:00 AM',
    endTime: '10:00 PM',
    dayLabel: 'Wednesday October 14th',
    recurrenceType: 'Does not Repeat',
    recurring: false,
    imageUrl: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?w=926&q=80',
  },
  {
    id: '2342013',
    slug: 'halloween',
    title: 'Halloween',
    description: 'Bring your best costume and join us on Halloween!',
    startDate: '2026-10-31',
    endDate: null,
    startTime: '11:00 AM',
    endTime: '10:00 PM',
    dayLabel: 'Saturday October 31st',
    recurrenceType: 'Does not Repeat',
    recurring: false,
    imageUrl: 'https://images.unsplash.com/photo-1509557965875-b88c97052f0e?w=926&q=80',
  },
  {
    id: '2487071',
    slug: 'national-sandwich-day',
    title: 'National Sandwich Day',
    description: 'Because food tastes better between bread!',
    startDate: '2026-11-03',
    endDate: null,
    startTime: '11:00 AM',
    endTime: '8:00 PM',
    dayLabel: 'Tuesday November 3rd',
    recurrenceType: 'Does not Repeat',
    recurring: false,
    imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=926&q=80',
  },
  {
    id: '2415121',
    slug: 'thanksgiving',
    title: 'Thanksgiving',
    description: 'Bring your friends and family by on Thanksgiving Day for a celebratory feast!',
    startDate: '2026-11-26',
    endDate: null,
    startTime: '11:00 AM',
    endTime: '10:00 PM',
    dayLabel: 'Thursday November 26th',
    recurrenceType: 'Does not Repeat',
    recurring: false,
    imageUrl: 'https://static.spotapps.co/spots/1f/e3d81c81894c86a52cd390751b676f/w926',
  },
];

const PACKAGE_MENUS = [
  { id: 'fs-brunch-golden', name: 'Family Style Brunch — Golden', price: 30, summary: '2 entrées · brunch classics', min: 11 },
  { id: 'fs-lunch', name: 'Family Style Lunch', price: 32, summary: '2 entrées · 2 sides · soft drinks', min: 11 },
  { id: 'fs-dinner', name: 'Family Style Dinner', price: 43, summary: '2 entrées · dessert · soft drinks', min: 11 },
  { id: 'golden-buffet', name: 'Golden Buffet (Private Event)', price: 40, summary: '2 entrées · 3 sides · dessert', min: 25 },
];

export default function SylviaRestaurantApp() {
  const [view, setView] = useState<'pinboard' | 'agenda' | 'calendar'>('pinboard');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [selectedEvent, setSelectedEvent] = useState<SylviaEvent | null>(null);
  const [partySize, setPartySize] = useState(4);
  const [selectedPkg, setSelectedPkg] = useState<string | null>(null);
  const [guestName, setGuestName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState<{ id: string; eventTitle: string; partySize: number } | null>(null);

  const visibleEvents = SEED_EVENTS.filter((e) => {
    if (monthFilter === 'all') return true;
    return e.startDate.slice(5, 7) === monthFilter || e.recurring;
  });

  const qualifyingMenus = PACKAGE_MENUS.filter((m) => partySize >= m.min);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !guestName.trim()) return;
    setConfirmed({
      id: `SYL-${Math.floor(1000 + Math.random() * 8999)}`,
      eventTitle: selectedEvent.title,
      partySize,
    });
    setGuestName('');
    setEmail('');
    setNotes('');
  };

  return (
    <div className="min-h-full bg-[#331F52] text-white font-serif">
      {/* Black Top Logo Chrome (exact Sylvia's header) */}
      <header className="bg-black border-b border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
          <div className="flex items-center gap-3">
            <Image
              src="https://static.spotapps.co/website_images/ab_websites/10649_website_v1/logo.png"
              alt="Sylvia's Restaurant logo"
              width={130}
              height={60}
              unoptimized
              className="h-12 w-auto object-contain"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-sans text-white/80">
            <span>(212)-996-0660</span>
            <span>info@sylviasrestaurant.com</span>
            <span className="text-[#F5C552] font-semibold">328 Malcolm X Blvd, Harlem NYC</span>
          </div>
        </div>

        {/* Purple Nav Tabs Bar (#331F52) */}
        <div className="bg-[#331F52] shadow-md">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-6 px-5 py-2.5 text-sm font-sans font-semibold tracking-wide uppercase">
            <span className="text-white/75">Menu</span>
            <span className="text-white/75">Catering / Parties</span>
            <span className="text-[#F5C552] border-b-2 border-[#F5C552] pb-0.5">Events</span>
            <span className="text-white/75">News</span>
            <span className="text-white/75">Gift Cards</span>
            <span className="text-white/75">Reserve</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-5 py-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-4xl font-bold tracking-tight text-[#F5C552]">Events</h1>
          <p className="font-sans text-sm text-white/80">
            Queen of Soul Food · Click any event to reserve a table or large-party package
          </p>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-md bg-black/25 p-3 font-sans">
          <div className="flex flex-wrap gap-2">
            {(['pinboard', 'agenda', 'calendar'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`rounded px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                  view === v
                    ? 'bg-[#F5C552] text-[#2d2440]'
                    : 'bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="rounded bg-[#F5C552] px-3 py-1.5 text-xs font-bold text-[#2d2440] outline-none"
          >
            <option value="all">All months</option>
            <option value="08">August</option>
            <option value="09">September</option>
            <option value="10">October</option>
            <option value="11">November</option>
          </select>
        </div>

        {/* Pinboard / Agenda View */}
        {view !== 'calendar' && (
          <div
            className={
              view === 'pinboard'
                ? 'grid gap-6 sm:grid-cols-2 lg:grid-cols-3'
                : 'space-y-4'
            }
          >
            {visibleEvents.map((ev) => (
              <div
                key={ev.id}
                onClick={() => {
                  setSelectedEvent(ev);
                  setConfirmed(null);
                }}
                className={`cursor-pointer overflow-hidden rounded-sm bg-white text-[#2d2440] shadow-xl transition-transform hover:-translate-y-1 ${
                  view === 'agenda' ? 'flex flex-col sm:flex-row' : 'flex flex-col'
                }`}
              >
                <div className={view === 'agenda' ? 'sm:w-64 shrink-0' : 'aspect-[3/2] w-full'}>
                  <Image
                    src={ev.imageUrl}
                    alt={ev.title}
                    width={600}
                    height={400}
                    unoptimized
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-2">
                  <div>
                    <h2 className="text-lg font-bold leading-snug text-[#331F52]">{ev.title}</h2>
                    <p className="mt-1 font-sans text-xs font-bold uppercase tracking-wide text-[#946400]">
                      {ev.dayLabel}
                    </p>
                    <p className="mt-2 font-sans text-xs text-slate-700 leading-relaxed line-clamp-3">
                      {ev.description}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-200 flex items-center justify-between font-sans text-xs font-bold text-[#331F52]">
                    <span>
                      {ev.startTime} – {ev.endTime}
                    </span>
                    <span className="rounded bg-[#F5C552] px-2.5 py-1 text-[#2d2440]">
                      Reserve →
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Calendar Grid View */}
        {view === 'calendar' && (
          <div className="rounded bg-white p-5 text-[#2d2440] font-sans">
            <h2 className="text-lg font-bold text-[#331F52] mb-4">2026 Events Schedule</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleEvents.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => {
                    setSelectedEvent(ev);
                    setConfirmed(null);
                  }}
                  className="cursor-pointer rounded border border-[#331F52]/20 bg-[#fff9e8] p-4 hover:border-[#331F52]"
                >
                  <div className="text-xs font-bold text-[#946400]">{ev.startDate}</div>
                  <div className="mt-1 font-bold text-[#331F52]">{ev.title}</div>
                  <div className="mt-1 text-xs text-slate-600">
                    {ev.startTime} – {ev.endTime}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Two-Column Sylvia's Modal (gold info/form + left photo/packages) */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 font-sans"
          onClick={() => setSelectedEvent(null)}
        >
          <div
            className="relative grid max-h-[90vh] w-full max-w-4xl overflow-hidden rounded bg-[#f5c552] text-[#2d2440] shadow-2xl md:grid-cols-[42%_58%]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Left column: Photo + Large-party packages */}
            <div className="flex flex-col bg-[#e8b63e] overflow-y-auto">
              <div className="h-56 shrink-0 overflow-hidden">
                <Image
                  src={selectedEvent.imageUrl}
                  alt={selectedEvent.title}
                  width={600}
                  height={400}
                  unoptimized
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[#4a3610]">
                  Large Party Packages (11+ Guests)
                </p>
                {qualifyingMenus.length === 0 ? (
                  <p className="text-xs text-[#4a3610]/85">
                    Increase party size to 11+ guests to unlock Sylvia&apos;s Family Style &amp; Private Event packages.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {qualifyingMenus.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setSelectedPkg(selectedPkg === m.id ? null : m.id)}
                        className={`w-full rounded border p-2.5 text-left text-xs transition-colors ${
                          selectedPkg === m.id
                            ? 'border-[#331F52] bg-[#331F52] text-white'
                            : 'border-[#4a3610]/20 bg-white/70 text-[#2d2440]'
                        }`}
                      >
                        <div className="flex justify-between font-bold">
                          <span>{m.name}</span>
                          <span>${m.price}/guest</span>
                        </div>
                        <div className="opacity-80 mt-0.5">{m.summary}</div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right column: Event details + Reservation Form */}
            <div className="overflow-y-auto p-6 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#331F52]">
                    {selectedEvent.title}
                  </h2>
                  <p className="text-xs font-bold uppercase text-[#4a3610] mt-1">
                    {selectedEvent.dayLabel} · {selectedEvent.startTime} – {selectedEvent.endTime}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedEvent(null)}
                  className="h-8 w-8 rounded-full bg-black/15 text-lg font-bold text-[#2d2440] hover:bg-black/25"
                >
                  ×
                </button>
              </div>

              <p className="text-xs leading-relaxed text-[#2d2440]/90">{selectedEvent.description}</p>

              {confirmed ? (
                <div className="rounded border border-[#331F52] bg-white p-4 space-y-1 text-xs">
                  <div className="font-bold text-[#331F52] text-sm">
                    Reservation Confirmed ({confirmed.id})
                  </div>
                  <p>
                    Booked table for <strong>{confirmed.partySize} guests</strong> at{' '}
                    <strong>{confirmed.eventTitle}</strong>.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-3 border-t border-black/20 pt-3 text-xs">
                  <h3 className="text-sm font-bold text-[#2d2440]">Reserve a Table</h3>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block font-bold mb-1">Guest Name</label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Full name"
                        className="w-full rounded border border-black/20 bg-white px-3 py-2 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold mb-1">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full rounded border border-black/20 bg-white px-3 py-2 outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">
                      Party Size: <span className="text-[#331F52]">{partySize} guests</span>
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={30}
                      value={partySize}
                      onChange={(e) => setPartySize(Number(e.target.value))}
                      className="w-full accent-[#331F52]"
                    />
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Notes</label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Dietary notes or celebration details"
                      className="w-full rounded border border-black/20 bg-white px-3 py-2 outline-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded bg-[#331F52] py-2.5 font-bold text-[#F5C552] hover:bg-[#25153d]"
                  >
                    Confirm Reservation
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
