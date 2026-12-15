'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { ShoppingBag, Plus, Minus, CheckCircle2, Calendar, Mail, MapPin } from 'lucide-react';

type Tab = 'home' | 'menu' | 'events' | 'contact';

interface MenuItem {
  id: string;
  name: string;
  category: 'Somali Coffee & Tea' | 'Catering Urns' | 'Pastries & Bites';
  price: number;
  description: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'shaah',
    name: 'Traditional Somali Shaah',
    category: 'Somali Coffee & Tea',
    price: 4.75,
    description: 'Black tea simmered slowly with green cardamom, cinnamon bark, cloves, and warm milk.',
  },
  {
    id: 'qahwa',
    name: 'Spiced Qahwa (Cardamom Coffee)',
    category: 'Somali Coffee & Tea',
    price: 5.25,
    description: 'Aromatic dark roast brewed with crushed cardamom pods and ginger.',
  },
  {
    id: 'catering-urn-shaah',
    name: 'Event Shaah Service Urn (Serves 20)',
    category: 'Catering Urns',
    price: 68.0,
    description: 'Insulated brass-tap service dispenser with cups, stirrers, raw sugar, and spiced milk.',
  },
  {
    id: 'catering-urn-qahwa',
    name: 'Event Qahwa Espresso Bar (Serves 25)',
    category: 'Catering Urns',
    price: 85.0,
    description: 'Full Somali coffee service brought directly to your wedding, office, or family gathering.',
  },
  {
    id: 'sambusa',
    name: 'Crispy Spiced Sambusa Tray (12 pcs)',
    category: 'Pastries & Bites',
    price: 28.0,
    description: 'Hand-folded golden triangles filled with spiced beef or lentils and fresh cilantro.',
  },
  {
    id: 'mandazi',
    name: 'Cardamom Mandazi & Halwo Box',
    category: 'Pastries & Bites',
    price: 24.0,
    description: 'Warm pillowy cardamom dough paired with traditional spiced Somali halwo.',
  },
];

export default function ZainoubiaCafeApp() {
  const [tab, setTab] = useState<Tab>('home');
  const [bagOpen, setBagOpen] = useState(false);
  const [cart, setCart] = useState<Record<string, number>>({ shaah: 2 });
  const [eventSubmitted, setEventSubmitted] = useState(false);
  const [eventType, setEventType] = useState('Wedding / Nikah');
  const [guestCount, setGuestCount] = useState('60');
  const [eventDate, setEventDate] = useState('2026-12-28');
  const [contactEmail, setContactEmail] = useState('');

  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => {
    const item = MENU_ITEMS.find((m) => m.id === id);
    return sum + (item ? item.price * qty : 0);
  }, 0);

  const adjustQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  return (
    <div className="min-h-full bg-[#e5dcd2] text-[#361e19] font-sans">
      {/* Top Navbar (exact Zainoubia Café screenshot layout) */}
      <header className="sticky top-9 z-40 border-b border-[#361e19]/10 bg-[#e5dcd2]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <button
            type="button"
            onClick={() => setTab('home')}
            className="flex h-12 w-12 items-center justify-center rounded-full bg-white shadow-xs border border-[#361e19]/10"
            title="Zainoubia Café"
          >
            <span className="font-serif text-[10px] font-bold tracking-tight text-[#361e19]">
              Zainoubia
            </span>
          </button>

          <nav className="flex items-center gap-2 sm:gap-4 text-xs sm:text-sm font-medium">
            {(['home', 'menu', 'events', 'contact'] as Tab[]).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-1.5 capitalize transition-colors ${
                  tab === t
                    ? 'bg-[#d9cdc0] font-semibold text-[#361e19]'
                    : 'text-[#361e19]/75 hover:text-[#361e19]'
                }`}
              >
                {t}
              </button>
            ))}

            <button
              type="button"
              onClick={() => setBagOpen((o) => !o)}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#361e19]/20 hover:bg-[#d9cdc0]/60 transition-colors"
              aria-label="Open order bag"
            >
              <ShoppingBag className="h-4 w-4 text-[#361e19]" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#7c391f] text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* HOME SECTION */}
      {tab === 'home' && (
        <main className="mx-auto max-w-6xl px-6 py-8 sm:py-12">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <div className="space-y-6">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6e574e]">
                &#9632; SOMALI CATERING CAFE &middot; NEW YORK CITY
              </p>

              <h1 className="font-serif text-5xl sm:text-6xl font-bold leading-[0.98] tracking-tight text-[#361e19]">
                Somali Hospitality, Made To Share.
              </h1>

              <p className="max-w-md text-base leading-relaxed text-[#5a433b]">
                Thoughtful Somali coffee and tea service, brought to your wedding, office or family celebration.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setTab('events')}
                  className="rounded-md bg-[#7c391f] px-6 py-3 text-sm font-semibold text-[#fdf9f4] hover:bg-[#642c17] transition-colors"
                >
                  Plan your event
                </button>
                <button
                  type="button"
                  onClick={() => setTab('menu')}
                  className="rounded-md border border-[#361e19]/25 bg-transparent px-6 py-3 text-sm font-semibold text-[#361e19] hover:bg-[#d9cdc0]/60 transition-colors"
                >
                  Explore the menu
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-sm shadow-lg border border-[#361e19]/10">
              <Image
                src="/images/zainoubia-station.jpg"
                alt="Zainoubia Café Somali coffee and tea catering station"
                width={892}
                height={1122}
                className="w-full h-[460px] object-cover"
              />
            </div>
          </div>
        </main>
      )}

      {/* MENU SECTION */}
      {tab === 'menu' && (
        <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6e574e]">
              CURATED MENU
            </p>
            <h2 className="mt-1 font-serif text-4xl font-bold text-[#361e19]">
              Coffee, Shaah &amp; Catering Platters
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {MENU_ITEMS.map((item) => {
              const qty = cart[item.id] || 0;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-lg border border-[#361e19]/15 bg-[#efe7dd] p-5 space-y-4"
                >
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#7c391f]">
                      {item.category}
                    </span>
                    <h3 className="font-serif text-lg font-bold text-[#361e19]">{item.name}</h3>
                    <p className="text-xs leading-relaxed text-[#5a433b]">{item.description}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[#361e19]/10">
                    <span className="text-sm font-bold text-[#361e19]">${item.price.toFixed(2)}</span>
                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, 1)}
                        className="inline-flex items-center gap-1 rounded-md bg-[#7c391f] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#642c17]"
                      >
                        <Plus className="h-3.5 w-3.5" /> Add
                      </button>
                    ) : (
                      <div className="flex items-center gap-2 rounded-md border border-[#361e19]/20 bg-white/60 px-2 py-1">
                        <button type="button" onClick={() => adjustQty(item.id, -1)}>
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="text-xs font-bold">{qty}</span>
                        <button type="button" onClick={() => adjustQty(item.id, 1)}>
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      )}

      {/* EVENTS / CATERING PLANNER */}
      {tab === 'events' && (
        <main className="mx-auto max-w-4xl px-6 py-10 space-y-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6e574e]">
              MOBILE COFFEE &amp; SHAAH BAR
            </p>
            <h2 className="mt-1 font-serif text-4xl font-bold text-[#361e19]">
              Plan Your Event Catering
            </h2>
          </div>

          <div className="rounded-lg border border-[#361e19]/15 bg-[#efe7dd] p-6 space-y-4">
            {eventSubmitted ? (
              <div className="flex items-center gap-3 rounded-md bg-emerald-900/10 p-4 text-sm text-emerald-950">
                <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0" />
                Catering inquiry received for <strong>{eventType}</strong> ({guestCount} guests on {eventDate}).
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEventSubmitted(true);
                }}
                className="grid gap-4 sm:grid-cols-2 text-xs"
              >
                <div>
                  <label className="block font-bold mb-1">Occasion</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-full rounded border border-[#361e19]/20 bg-white px-3 py-2.5 outline-none"
                  >
                    <option>Wedding / Nikah</option>
                    <option>Corporate Office Pop-Up</option>
                    <option>Family Celebration</option>
                    <option>Community Gathering</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Estimated Guests</label>
                  <input
                    type="number"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="w-full rounded border border-[#361e19]/20 bg-white px-3 py-2.5 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Event Date</label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full rounded border border-[#361e19]/20 bg-white px-3 py-2.5 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded border border-[#361e19]/20 bg-white px-3 py-2.5 outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 rounded-md bg-[#7c391f] px-6 py-3 font-semibold text-white hover:bg-[#642c17]"
                  >
                    <Calendar className="h-4 w-4" /> Request Catering Proposal
                  </button>
                </div>
              </form>
            )}
          </div>
        </main>
      )}

      {/* CONTACT */}
      {tab === 'contact' && (
        <main className="mx-auto max-w-4xl px-6 py-10 space-y-6">
          <h2 className="font-serif text-4xl font-bold text-[#361e19]">Visit &amp; Contact</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg border border-[#361e19]/15 bg-[#efe7dd] p-5 space-y-2 text-sm">
              <p className="font-bold flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#7c391f]" /> New York City
              </p>
              <p className="text-xs text-[#5a433b]">Serving all five boroughs for full-service Somali tea and coffee catering.</p>
            </div>
            <div className="rounded-lg border border-[#361e19]/15 bg-[#efe7dd] p-5 space-y-2 text-sm">
              <p className="font-bold flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#7c391f]" /> Bookings &amp; Tastings
              </p>
              <p className="text-xs text-[#5a433b]">hello@zainoubiacafe.com &middot; Daily tastings by appointment.</p>
            </div>
          </div>
        </main>
      )}

      {/* ORDER BAG DRAWER */}
      {bagOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          onClick={() => setBagOpen(false)}
        >
          <div
            className="h-full w-full max-w-sm bg-[#efe7dd] p-6 shadow-2xl flex flex-col justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#361e19]/15 pb-3">
                <h3 className="font-serif text-xl font-bold">Your Catering Bag</h3>
                <button type="button" onClick={() => setBagOpen(false)} className="text-lg font-bold">
                  ×
                </button>
              </div>
              {totalItems === 0 ? (
                <p className="text-xs text-[#5a433b]">Your bag is empty.</p>
              ) : (
                <div className="space-y-3">
                  {Object.entries(cart).map(([id, qty]) => {
                    const item = MENU_ITEMS.find((m) => m.id === id);
                    if (!item) return null;
                    return (
                      <div key={id} className="flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold">{item.name}</p>
                          <p className="text-[#5a433b]">
                            {qty} &times; ${item.price.toFixed(2)}
                          </p>
                        </div>
                        <span className="font-bold">${(item.price * qty).toFixed(2)}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-[#361e19]/15 pt-4 space-y-3">
              <div className="flex justify-between font-bold">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setBagOpen(false);
                  setTab('events');
                }}
                className="w-full rounded-md bg-[#7c391f] py-2.5 text-xs font-semibold text-white"
              >
                Continue to Event Details
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
