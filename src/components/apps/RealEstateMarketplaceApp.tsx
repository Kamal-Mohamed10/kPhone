'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Building2,
  Check,
  CheckCircle2,
  Clock3,
  Heart,
  Home,
  KeyRound,
  Layers3,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
} from 'lucide-react';

type View = 'home' | 'sell-and-buy' | 'dashboard';
type SnapshotKey = 'selling' | 'buying' | 'both';

const SNAPSHOT_VIEWS = {
  selling: {
    label: 'Selling soon',
    eyebrow: 'Seller snapshot',
    title: 'Price it with a plan, not a guess.',
    description:
      'See the neighborhood context behind your estimate, then decide whether you are ready to list or still building your timeline.',
    image: '/images/realestate/exterior.jpg',
    price: '$485k',
    priceLabel: 'Est. value',
    trend: '+4.8%',
    trendLabel: '12-mo market shift',
    stat: '3.2 mo',
    statLabel: 'Median time nearby',
  },
  buying: {
    label: 'Buying soon',
    eyebrow: 'Buyer snapshot',
    title: 'Your next address starts with timing.',
    description:
      'A clear purchase window helps agents bring the right inventory, financing conversations, and move timeline to the table.',
    image: '/images/realestate/kitchen.jpg',
    price: '30–90',
    priceLabel: 'Day window',
    trend: 'High',
    trendLabel: 'Dual-move demand',
    stat: '92/100',
    statLabel: 'Intent signal',
  },
  both: {
    label: 'Sell + buy',
    eyebrow: 'Full-move snapshot',
    title: 'The strongest signal is the whole move.',
    description:
      'Capture both sides of your transition so the right agent can help you sequence the sale, the search, and everything in between.',
    image: '/images/realestate/interior-warm.jpg',
    price: '2×',
    priceLabel: 'More context',
    trend: 'Priority',
    trendLabel: 'Agent match',
    stat: '4.9/5',
    statLabel: 'Clarity score',
  },
} as const;

const STATE_RATE: Record<string, number> = {
  CA: 720,
  CO: 510,
  FL: 420,
  GA: 360,
  IL: 300,
  MA: 650,
  NC: 350,
  NJ: 480,
  NY: 610,
  OH: 250,
  PA: 270,
  TX: 300,
  WA: 560,
};

function estimateHomeValue(state: string, sqft: number, beds: number, baths: number) {
  if (sqft < 300) return null;
  const rate = STATE_RATE[state.trim().toUpperCase()] ?? 300;
  const raw = sqft * rate + (beds - 3) * 12000 + (baths - 2) * 9000;
  return Math.max(150000, Math.round(raw / 5000) * 5000);
}

interface MarketplaceLead {
  id: string;
  location: string;
  estValue: number;
  specs: string;
  timeline: string;
  intent: number;
  buyingNext: boolean;
  unlocked: boolean;
  contactName: string;
}

const INITIAL_LEADS: MarketplaceLead[] = [
  {
    id: 'MS-901',
    location: 'Austin, TX 78704',
    estValue: 485000,
    specs: '3 bed · 2 bath · 1,840 ft²',
    timeline: 'Selling + buying in 30–90 days',
    intent: 92,
    buyingNext: true,
    unlocked: false,
    contactName: 'Jordan Mitchell',
  },
  {
    id: 'MS-902',
    location: 'Brooklyn, NY 11216',
    estValue: 1120000,
    specs: '4 bed · 2.5 bath · 2,100 ft²',
    timeline: 'Selling + buying within 60 days',
    intent: 88,
    buyingNext: true,
    unlocked: true,
    contactName: 'Elena Alvarez',
  },
];

export default function RealEstateMarketplaceApp() {
  const [view, setView] = useState<View>('home');
  const [snapshotKey, setSnapshotKey] = useState<SnapshotKey>('both');
  const [savedSnapshot, setSavedSnapshot] = useState(false);
  const [leads, setLeads] = useState<MarketplaceLead[]>(INITIAL_LEADS);

  // 4-step Sell & Buy intake state
  const [step, setStep] = useState(0);
  const [street, setStreet] = useState('412 Barton Springs Rd');
  const [city, setCity] = useState('Austin');
  const [stateCode, setStateCode] = useState('TX');
  const [sqft, setSqft] = useState(1840);
  const [beds, setBeds] = useState(3);
  const [baths, setBaths] = useState(2);
  const [buyingNext, setBuyingNext] = useState(true);
  const [timeline, setTimeline] = useState('Within 30–60 days');
  const [fullName, setFullName] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const estimatedValue = useMemo(
    () => estimateHomeValue(stateCode, sqft, beds, baths),
    [stateCode, sqft, beds, baths]
  );

  const snapshot = SNAPSHOT_VIEWS[snapshotKey];

  const handleSubmitIntake = (e: React.FormEvent) => {
    e.preventDefault();
    const newLead: MarketplaceLead = {
      id: `MS-${Math.floor(910 + Math.random() * 89)}`,
      location: `${city}, ${stateCode.toUpperCase()}`,
      estValue: estimatedValue ?? 485000,
      specs: `${beds} bed · ${baths} bath · ${sqft.toLocaleString()} ft²`,
      timeline: buyingNext ? `Selling + buying (${timeline})` : `Selling (${timeline})`,
      intent: buyingNext ? 92 : 70,
      buyingNext,
      unlocked: true,
      contactName: fullName.trim() || 'New Homeowner',
    };
    setLeads((prev) => [newLead, ...prev]);
    setSubmitted(true);
  };

  return (
    <div className="min-h-full bg-[#f6f2ea] text-[#10243b]">
      {/* Exact MoveSmart SiteHeader */}
      <header className="sticky top-9 z-40 border-b border-[#10243b]/10 bg-[#f6f2ea]/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <button
            type="button"
            onClick={() => setView('home')}
            className="flex items-center gap-2.5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ff6b4a] text-white shadow-lg shadow-[#ff6b4a]/25">
              <Building2 className="h-5 w-5" />
            </span>
            <span className="text-lg font-black tracking-tight text-[#10243b]">MoveSmart</span>
          </button>

          <nav className="flex items-center gap-4 sm:gap-6 text-sm font-bold text-[#5c6a79]">
            <button
              type="button"
              onClick={() => setView('home')}
              className={view === 'home' ? 'text-[#10243b]' : 'hover:text-[#10243b]'}
            >
              Overview
            </button>
            <button
              type="button"
              onClick={() => setView('sell-and-buy')}
              className={view === 'sell-and-buy' ? 'text-[#ff6b4a]' : 'hover:text-[#10243b]'}
            >
              Sell &amp; Buy
            </button>
            <button
              type="button"
              onClick={() => setView('dashboard')}
              className={view === 'dashboard' ? 'text-[#10243b]' : 'hover:text-[#10243b]'}
            >
              Agent Dashboard
            </button>
          </nav>

          <button
            type="button"
            onClick={() => {
              setView('sell-and-buy');
              setSubmitted(false);
              setStep(0);
            }}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#10243b] px-4 py-2 text-xs font-black text-white hover:bg-[#1c3c5c]"
          >
            Get my value <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* MARKETING HOME VIEW */}
      {view === 'home' && (
        <main>
          <section className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div>
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#10243b]/10 bg-white/80 px-3.5 py-1.5 text-xs font-bold shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-[#ff6b4a]" />
                The dual-transaction lead marketplace
              </div>
              <h1 className="text-4xl font-extrabold leading-[1.03] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Your next move is more than one transaction.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-[#5c6a79] sm:text-lg">
                MoveSmart helps homeowners sell and buy with confidence, then connects high-intent movers to the local agents ready to help.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setView('sell-and-buy');
                    setSubmitted(false);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-[#2563eb] px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-[#1d4ed8]"
                >
                  Check my home value <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setView('dashboard')}
                  className="inline-flex items-center gap-2 rounded-full border border-[#10243b]/15 bg-white px-6 py-3 text-sm font-bold text-[#10243b] hover:bg-slate-50"
                >
                  Open Agent Marketplace
                </button>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-5 text-xs font-semibold text-[#5c6a79]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-[#06b6d4]" /> Free, private intake
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 className="h-4 w-4 text-[#06b6d4]" /> Takes about 3 minutes
                </span>
              </div>
            </div>

            {/* Live High-Intent Lead Preview Card */}
            <div className="rounded-3xl border border-white/80 bg-white/95 p-6 shadow-xl space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <div className="mb-1.5 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#0891b2]">
                    <span className="h-2 w-2 rounded-full bg-[#06b6d4]" />
                    High-intent lead preview
                  </div>
                  <h2 className="text-xl font-bold text-[#10243b]">
                    A stronger signal than &ldquo;just browsing.&rdquo;
                  </h2>
                </div>
                <span className="rounded-lg bg-cyan-500/10 px-2 py-1 text-xs font-bold text-cyan-700">
                  LIVE
                </span>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-[#5c6a79]">Estimated home value</p>
                  <p className="mt-0.5 text-3xl font-extrabold text-slate-950">$485,000</p>
                </div>
                <div className="rounded-xl bg-blue-600/10 px-3 py-2 text-right">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-700">Intent</p>
                  <p className="text-sm font-extrabold text-blue-700">92 / 100</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-[#f6f2ea]/60 p-3">
                  <p className="text-[#5c6a79]">Location</p>
                  <p className="mt-1 flex items-center gap-1 font-bold text-[#10243b]">
                    <MapPin className="h-3.5 w-3.5 text-cyan-600" /> Austin, TX 78704
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-[#f6f2ea]/60 p-3">
                  <p className="text-[#5c6a79]">Home</p>
                  <p className="mt-1 font-bold text-[#10243b]">3 bed · 2 bath · 1,840 ft²</p>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-blue-600/15 bg-blue-600/5 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#5c6a79]">Transaction profile</p>
                  <p className="mt-0.5 text-sm font-extrabold text-blue-700">
                    Selling + buying in 30–90 days
                  </p>
                </div>
                <Zap className="h-5 w-5 text-blue-600" />
              </div>

              <div className="space-y-1.5 border-t border-slate-200 pt-3 text-xs">
                <p className="font-bold uppercase tracking-wider text-[#5c6a79]">Protected until unlocked</p>
                <div className="flex justify-between">
                  <span className="text-[#5c6a79]">Full name</span>
                  <span className="select-none blur-sm">Jordan Mitchell</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5c6a79]">Contact details</span>
                  <span className="inline-flex items-center gap-1 font-bold text-blue-700">
                    <LockKeyhole className="h-3.5 w-3.5" /> Agent access only
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* MarketExplorer Section */}
          <section className="border-t border-[#10243b]/10 bg-[#f6f2ea] py-14">
            <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-6">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.22em] text-[#ff6b4a]">
                  Market snapshots
                </p>
                <h2 className="mt-2 text-3xl font-black tracking-tight text-[#10243b]">
                  More than a listing. A real move.
                </h2>
              </div>

              <div className="grid gap-6 lg:grid-cols-[0.86fr_1.14fr]">
                <div className="flex flex-col justify-between rounded-[2rem] bg-[#10243b] p-7 text-white">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-2 text-xs font-black uppercase tracking-[0.18em] text-sky-300">
                        <BarChart3 className="h-4 w-4" /> {snapshot.eyebrow}
                      </span>
                      <button
                        type="button"
                        onClick={() => setSavedSnapshot((s) => !s)}
                        className={`flex h-9 w-9 items-center justify-center rounded-full border ${
                          savedSnapshot ? 'border-[#ff8a70] bg-[#ff6b4a] text-white' : 'border-white/15 text-white/70'
                        }`}
                      >
                        <Heart className={`h-4 w-4 ${savedSnapshot ? 'fill-current' : ''}`} />
                      </button>
                    </div>
                    <h3 className="mt-6 text-2xl font-black leading-tight">{snapshot.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-slate-300">{snapshot.description}</p>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                        <p className="text-xs text-slate-400">{snapshot.priceLabel}</p>
                        <p className="mt-1 text-2xl font-black">{snapshot.price}</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                        <p className="text-xs text-slate-400">{snapshot.statLabel}</p>
                        <p className="mt-1 text-2xl font-black">{snapshot.stat}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                      <TrendingUp className="h-4 w-4" /> {snapshot.trend} · {snapshot.trendLabel}
                    </div>
                  </div>
                </div>

                <div className="relative min-h-[22rem] overflow-hidden rounded-[2rem] bg-[#dfe8ef] p-3">
                  <div className="relative h-full min-h-[20rem] overflow-hidden rounded-[1.5rem]">
                    <Image
                      src={snapshot.image}
                      alt={snapshot.label}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#10243b]/75 via-transparent to-transparent" />
                    <div className="absolute bottom-5 left-5 right-5 text-white">
                      <p className="text-xs font-bold uppercase tracking-widest text-white/75">
                        A little more clarity
                      </p>
                      <p className="mt-1 text-2xl font-black leading-tight">
                        Your move has a story. Give it the right setting.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 rounded-2xl border border-[#10243b]/10 bg-white/75 p-2">
                {(['selling', 'buying', 'both'] as SnapshotKey[]).map((key) => {
                  const Icon = key === 'selling' ? Home : key === 'buying' ? KeyRound : Layers3;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSnapshotKey(key)}
                      className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                        snapshotKey === key
                          ? 'bg-[#10243b] text-white'
                          : 'text-[#5c6a79] hover:bg-[#f6f2ea]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {SNAPSHOT_VIEWS[key].label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </main>
      )}

      {/* SELL & BUY INTAKE VIEW */}
      {view === 'sell-and-buy' && (
        <main>
          <section className="bg-[#10243b] text-white px-5 py-12 sm:px-8">
            <div className="mx-auto max-w-5xl space-y-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-bold text-sky-200">
                <Sparkles className="h-3.5 w-3.5 text-[#ff8a70]" /> Private move profile
              </div>
              <h1 className="text-3xl font-black tracking-tight sm:text-5xl">
                A little context can change the outcome.
              </h1>
              <p className="max-w-xl text-sm text-slate-300">
                Share your property details and dual-transaction timeline to calculate an instant home value signal.
              </p>
            </div>
          </section>

          <section className="mx-auto max-w-5xl px-5 py-10 sm:px-8">
            <div className="rounded-3xl border border-[#10243b]/10 bg-white p-6 sm:p-8 shadow-xl space-y-6">
              {submitted ? (
                <div className="space-y-4 text-center py-6">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <Check className="h-6 w-6" />
                  </div>
                  <h2 className="text-2xl font-black text-[#10243b]">
                    Move Profile Published
                  </h2>
                  <p className="text-sm text-[#5c6a79]">
                    Estimated value: <strong>${(estimatedValue ?? 485000).toLocaleString()}</strong>. Added to the Agent Dashboard.
                  </p>
                  <button
                    type="button"
                    onClick={() => setView('dashboard')}
                    className="rounded-full bg-[#10243b] px-6 py-2.5 text-xs font-bold text-white"
                  >
                    View in Agent Dashboard →
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitIntake} className="space-y-6">
                  <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <div className="flex gap-2">
                      {['Property', 'Next move', 'Timing', 'Contact'].map((label, i) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => setStep(i)}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            step === i
                              ? 'bg-[#ff6b4a] text-white'
                              : 'bg-[#f6f2ea] text-[#5c6a79]'
                          }`}
                        >
                          {i + 1}. {label}
                        </button>
                      ))}
                    </div>
                    {estimatedValue && (
                      <div className="text-right">
                        <span className="text-[10px] font-bold uppercase text-[#5c6a79]">Live Estimate</span>
                        <p className="text-base font-black text-[#10243b]">
                          ${estimatedValue.toLocaleString()}
                        </p>
                      </div>
                    )}
                  </div>

                  {step === 0 && (
                    <div className="grid gap-4 sm:grid-cols-2 text-xs">
                      <div className="sm:col-span-2">
                        <label className="block font-bold mb-1">Street Address</label>
                        <input
                          type="text"
                          value={street}
                          onChange={(e) => setStreet(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">City</label>
                        <input
                          type="text"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">State (2-letter)</label>
                        <input
                          type="text"
                          value={stateCode}
                          onChange={(e) => setStateCode(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block font-bold mb-1">Square Feet: {sqft.toLocaleString()} ft²</label>
                        <input
                          type="range"
                          min={500}
                          max={4500}
                          step={50}
                          value={sqft}
                          onChange={(e) => setSqft(Number(e.target.value))}
                          className="w-full accent-[#ff6b4a]"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-bold mb-1">Beds</label>
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={beds}
                            onChange={(e) => setBeds(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-bold mb-1">Baths</label>
                          <input
                            type="number"
                            min={1}
                            max={10}
                            value={baths}
                            onChange={(e) => setBaths(Number(e.target.value))}
                            className="w-full rounded-xl border border-slate-300 px-3 py-2 outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-3 text-xs">
                      <p className="font-bold text-sm">Are you planning to buy your next home too?</p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() => setBuyingNext(true)}
                          className={`rounded-2xl border p-4 text-left ${
                            buyingNext ? 'border-[#ff6b4a] bg-[#fff2ee]' : 'border-slate-200'
                          }`}
                        >
                          <div className="font-bold text-sm">Yes, selling and buying</div>
                          <p className="mt-1 text-[#5c6a79]">Unlocks dual-transaction priority matching.</p>
                        </button>
                        <button
                          type="button"
                          onClick={() => setBuyingNext(false)}
                          className={`rounded-2xl border p-4 text-left ${
                            !buyingNext ? 'border-[#ff6b4a] bg-[#fff2ee]' : 'border-slate-200'
                          }`}
                        >
                          <div className="font-bold text-sm">Selling only</div>
                          <p className="mt-1 text-[#5c6a79]">Focus solely on listing valuation &amp; timing.</p>
                        </button>
                      </div>
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-3 text-xs">
                      <label className="block font-bold text-sm">Preferred Timeline</label>
                      <select
                        value={timeline}
                        onChange={(e) => setTimeline(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none"
                      >
                        <option value="As soon as possible">As soon as possible</option>
                        <option value="Within 30–60 days">Within 30–60 days</option>
                        <option value="Within 90 days">Within 90 days</option>
                        <option value="6+ months away">6+ months away</option>
                      </select>
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-3 text-xs">
                      <label className="block font-bold text-sm">Full Name</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 outline-none"
                      />
                      <div className="flex items-center gap-2 text-[#5c6a79]">
                        <ShieldCheck className="h-4 w-4 text-[#2d8dc4]" />
                        Contact info stays protected until unlocked by a verified local agent.
                      </div>
                    </div>
                  )}

                  <div className="flex justify-between pt-2">
                    <button
                      type="button"
                      disabled={step === 0}
                      onClick={() => setStep((s) => Math.max(0, s - 1))}
                      className="rounded-full border border-slate-300 px-5 py-2 text-xs font-bold disabled:opacity-40"
                    >
                      Back
                    </button>
                    {step < 3 ? (
                      <button
                        type="button"
                        onClick={() => setStep((s) => Math.min(3, s + 1))}
                        className="rounded-full bg-[#10243b] px-6 py-2 text-xs font-bold text-white"
                      >
                        Continue →
                      </button>
                    ) : (
                      <button
                        type="submit"
                        className="rounded-full bg-[#ff6b4a] px-6 py-2 text-xs font-bold text-white hover:bg-[#e8563c]"
                      >
                        Submit Move Profile
                      </button>
                    )}
                  </div>
                </form>
              )}
            </div>
          </section>
        </main>
      )}

      {/* LEADFLOW AI AGENT DASHBOARD VIEW */}
      {view === 'dashboard' && (
        <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 space-y-6">
          <div className="rounded-2xl bg-[#10243b] p-6 text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#ff8a70]">LeadFlow AI CRM</p>
              <h1 className="text-2xl font-black">Agent Marketplace &amp; Unlocked Leads</h1>
            </div>
            <button
              type="button"
              onClick={() => setView('sell-and-buy')}
              className="rounded-full bg-[#ff6b4a] px-4 py-2 text-xs font-bold text-white"
            >
              + Add New Lead
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {leads.map((lead) => (
              <div
                key={lead.id}
                className="rounded-2xl border border-[#ffe0d8] bg-white p-5 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-[#ff6b4a]">{lead.id}</span>
                    <h2 className="text-lg font-extrabold text-[#10243b]">{lead.location}</h2>
                    <p className="text-xs text-[#5c6a79]">{lead.specs}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setLeads((prev) =>
                        prev.map((l) => (l.id === lead.id ? { ...l, unlocked: !l.unlocked } : l))
                      )
                    }
                    className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
                      lead.unlocked
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-[#10243b] text-white'
                    }`}
                  >
                    {lead.unlocked ? `Unlocked: ${lead.contactName}` : 'Unlock Lead'}
                  </button>
                </div>

                <div className="flex items-center justify-between rounded-xl bg-[#f6f2ea] px-4 py-2.5 text-xs">
                  <span className="font-semibold text-[#5c6a79]">{lead.timeline}</span>
                  <span className="font-black text-[#10243b]">
                    ${lead.estValue.toLocaleString()} · Intent {lead.intent}/100
                  </span>
                </div>
              </div>
            ))}
          </div>
        </main>
      )}
    </div>
  );
}
