'use client';

import React, { useState } from 'react';
import { Coffee, Plus, Minus, ShoppingBag, CheckCircle2, MapPin, Clock } from 'lucide-react';

interface MenuItem {
  id: string;
  name: string;
  category: 'Signature Coffee' | 'Specialty Tea' | 'Pastries & Brunch';
  price: number;
  description: string;
  badge?: string;
}

const MENU: MenuItem[] = [
  {
    id: 'cardamom-latte',
    name: 'Damascus Cardamom Cortado',
    category: 'Signature Coffee',
    price: 5.75,
    description: 'Double ristretto pulled over freshly cracked green cardamom and velvety steamed milk.',
    badge: 'House Favorite',
  },
  {
    id: 'pistachio-coldbrew',
    name: 'Roasted Pistachio Cold Foam Brew',
    category: 'Signature Coffee',
    price: 6.5,
    description: '18-hour slow-steeped single-origin cold brew crowned with salted pistachio cream.',
    badge: 'Seasonal',
  },
  {
    id: 'mint-tea',
    name: 'Maghrebi Fresh Mint Tea',
    category: 'Specialty Tea',
    price: 4.5,
    description: 'Gunpowder green tea steeped tableside with fresh spearmint sprigs and cane sugar.',
  },
  {
    id: 'saffron-chai',
    name: 'Saffron & Rose Masala Chai',
    category: 'Specialty Tea',
    price: 5.5,
    description: 'Whole-spice black tea infused with saffron threads and rosewater.',
  },
  {
    id: 'kunafa-croissant',
    name: 'Pistachio Kunafa Croissant',
    category: 'Pastries & Brunch',
    price: 7.25,
    description: 'Flaky laminated butter pastry filled with crispy kataifi and pistachio praline.',
    badge: 'Baked Hourly',
  },
  {
    id: 'zaatar-flatbread',
    name: 'Wild Za’atar & Labneh Brioche',
    category: 'Pastries & Brunch',
    price: 6.75,
    description: 'Warm sesame-crusted brioche topped with whipped labneh, olive oil, and thyme.',
  },
];

export default function ZainoubiaCafeApp() {
  const [category, setCategory] = useState<string>('All');
  const [cart, setCart] = useState<Record<string, number>>({ 'cardamom-latte': 1 });
  const [orderPlaced, setOrderPlaced] = useState(false);

  const visibleMenu = MENU.filter((item) => category === 'All' || item.category === category);

  const adjustQty = (id: string, delta: number) => {
    setOrderPlaced(false);
    setCart((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextQty };
    });
  };

  const cartEntries = Object.entries(cart)
    .map(([id, qty]) => ({ item: MENU.find((m) => m.id === id)!, qty }))
    .filter((e) => Boolean(e.item));

  const subtotal = cartEntries.reduce((sum, e) => sum + e.item.price * e.qty, 0);

  return (
    <div className="space-y-6">
      {/* Cafe Hero */}
      <div className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-950/70 via-stone-950 to-rose-950/50 p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Coffee className="h-3.5 w-3.5" />
            Zainoubia Cafe &amp; Lounge
          </div>
          <h2 className="text-xl font-black text-white">Artisanal Coffee, Tea &amp; Levantine Pastries</h2>
          <div className="flex flex-wrap items-center gap-4 text-xs text-amber-100/80 pt-1">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-amber-400" /> Brooklyn, NY
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-amber-400" /> Open Daily 7:30 AM – 10:00 PM
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-xs">
          {['All', 'Signature Coffee', 'Specialty Tea', 'Pastries & Brunch'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3 py-1 font-bold transition-colors ${
                category === cat ? 'bg-amber-500 text-stone-950' : 'bg-white/10 text-slate-200 hover:bg-white/15'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Menu Grid */}
        <div className="lg:col-span-3 grid gap-3.5 sm:grid-cols-2">
          {visibleMenu.map((item) => {
            const qty = cart[item.id] || 0;
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-slate-900/70 p-4 space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                      {item.category}
                    </span>
                    {item.badge && (
                      <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white">{item.name}</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  <span className="text-sm font-black text-white">${item.price.toFixed(2)}</span>
                  {qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => adjustQty(item.id, 1)}
                      className="flex items-center gap-1 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-stone-950 hover:bg-amber-400"
                    >
                      <Plus className="h-3 w-3" /> Add
                    </button>
                  ) : (
                    <div className="flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/10 px-2 py-0.5">
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, -1)}
                        className="p-1 text-amber-300 hover:text-white"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="text-xs font-bold text-white min-w-[14px] text-center">{qty}</span>
                      <button
                        type="button"
                        onClick={() => adjustQty(item.id, 1)}
                        className="p-1 text-amber-300 hover:text-white"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Tray */}
        <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4 h-fit">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              Pickup Order Tray
            </h3>
            <span className="text-xs font-semibold text-slate-400">Ready in ~10 min</span>
          </div>

          {orderPlaced && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              Order sent to the Zainoubia espresso bar! Pick up at the counter.
            </div>
          )}

          {cartEntries.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Your tray is empty. Select a drink or pastry from the menu.
            </p>
          ) : (
            <div className="space-y-2.5">
              {cartEntries.map(({ item, qty }) => (
                <div key={item.id} className="flex items-center justify-between text-xs border-b border-white/5 pb-2">
                  <div>
                    <p className="font-bold text-white">{item.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {qty} &times; ${item.price.toFixed(2)}
                    </p>
                  </div>
                  <span className="font-bold text-amber-300">${(item.price * qty).toFixed(2)}</span>
                </div>
              ))}

              <div className="flex items-center justify-between pt-2 text-sm font-black text-white">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(true);
                  setCart({});
                }}
                className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-black text-stone-950 hover:bg-amber-400 transition-colors"
              >
                Place Cafe Pickup Order
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
