'use client';

import React, { useState } from 'react';
import { Home, MapPin, Lock, Unlock, ArrowRight, CheckCircle2 } from 'lucide-react';

interface DualLead {
  id: string;
  address: string;
  saleEstimate: number;
  mortgageBalance: number;
  targetBorough: string;
  targetBudget: number;
  timeline: string;
  unlocked: boolean;
}

const INITIAL_LEADS: DualLead[] = [
  {
    id: 'DL-204',
    address: '418 Nostrand Ave, Brooklyn',
    saleEstimate: 940000,
    mortgageBalance: 410000,
    targetBorough: 'Queens (Astoria)',
    targetBudget: 1150000,
    timeline: '30–60 Days',
    unlocked: true,
  },
  {
    id: 'DL-205',
    address: '89-14 Elmhurst Ave, Queens',
    saleEstimate: 780000,
    mortgageBalance: 315000,
    targetBorough: 'Long Island (Nassau)',
    targetBudget: 950000,
    timeline: '60–90 Days',
    unlocked: false,
  },
];

export default function RealEstateMarketplaceApp() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [address, setAddress] = useState('214 Bedford Ave, Brooklyn NY');
  const [saleEstimate, setSaleEstimate] = useState(860000);
  const [mortgageBalance, setMortgageBalance] = useState(390000);
  const [timeline, setTimeline] = useState('30–60 Days');
  const [targetBorough, setTargetBorough] = useState('Manhattan / Upper West Side');
  const [targetBudget, setTargetBudget] = useState(1100000);
  const [leads, setLeads] = useState<DualLead[]>(INITIAL_LEADS);
  const [submittedBanner, setSubmittedBanner] = useState(false);

  const estimatedEquity = Math.max(0, saleEstimate - mortgageBalance);
  const netSaleProceeds = Math.round(estimatedEquity * 0.94);

  const handleSubmitLead = () => {
    const newLead: DualLead = {
      id: `DL-${Math.floor(210 + Math.random() * 789)}`,
      address: address.trim() || 'NYC Subject Property',
      saleEstimate,
      mortgageBalance,
      targetBorough,
      targetBudget,
      timeline,
      unlocked: true,
    };
    setLeads((prev) => [newLead, ...prev]);
    setSubmittedBanner(true);
    setStep(1);
  };

  const toggleUnlock = (id: string) => {
    setLeads((prev) =>
      prev.map((l) => (l.id === id ? { ...l, unlocked: !l.unlocked } : l))
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Multi-Step Sell & Buy Funnel */}
      <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Home className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-bold text-white">Sell &amp; Buy Intake Funnel</h2>
          </div>
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
            Step {step} of 3
          </span>
        </div>

        {submittedBanner && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            Dual-transaction lead added to the agent marketplace!
          </div>
        )}

        {step === 1 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Current Property Address</label>
              <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2">
                <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-transparent text-xs text-white outline-none"
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Estimated Sale Value</span>
                <span className="font-bold text-white">${saleEstimate.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={350000}
                max={2500000}
                step={25000}
                value={saleEstimate}
                onChange={(e) => setSaleEstimate(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-sky-600 py-2.5 text-xs font-bold text-white hover:bg-sky-500"
            >
              Next: Mortgage &amp; Timeline <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Remaining Mortgage</span>
                <span className="font-bold text-white">${mortgageBalance.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={0}
                max={1800000}
                step={20000}
                value={mortgageBalance}
                onChange={(e) => setMortgageBalance(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Target Transition Timeline</label>
              <select
                value={timeline}
                onChange={(e) => setTimeline(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none"
              >
                <option value="Immediate (< 30 Days)">Immediate (&lt; 30 Days)</option>
                <option value="30–60 Days">30–60 Days</option>
                <option value="60–90 Days">60–90 Days</option>
                <option value="3–6 Months">3–6 Months</option>
              </select>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-slate-300"
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => setStep(3)}
                className="flex-1 rounded-xl bg-sky-600 py-2.5 text-xs font-bold text-white hover:bg-sky-500"
              >
                Next: Target Purchase
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-400">Target Purchase Location</label>
              <input
                type="text"
                value={targetBorough}
                onChange={(e) => setTargetBorough(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/40 px-3 py-2 text-xs text-white outline-none"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Next Home Budget</span>
                <span className="font-bold text-white">${targetBudget.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={400000}
                max={3000000}
                step={25000}
                value={targetBudget}
                onChange={(e) => setTargetBudget(Number(e.target.value))}
                className="w-full accent-sky-500"
              />
            </div>

            <div className="rounded-xl border border-sky-500/20 bg-sky-950/30 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Est. Net Sale Proceeds (after 6% costs)</span>
                <span className="font-black text-emerald-400">${netSaleProceeds.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Down Payment Coverage</span>
                <span className="font-bold text-sky-300">
                  {Math.round((netSaleProceeds / targetBudget) * 100)}% of target price
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-bold text-slate-300"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleSubmitLead}
                className="flex-1 rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
              >
                Publish Lead
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Agent Marketplace */}
      <div className="lg:col-span-3 rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-white">B2B Agent Lead Marketplace (RLS Simulation)</h2>
            <p className="text-xs text-slate-400">
              Verified dual-sided sell + buy opportunities ranked by combined transaction volume.
            </p>
          </div>
          <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-slate-200">
            {leads.length} Active Leads
          </span>
        </div>

        <div className="space-y-3">
          {leads.map((lead) => {
            const combinedGmv = lead.saleEstimate + lead.targetBudget;
            const equity = Math.max(0, lead.saleEstimate - lead.mortgageBalance);
            return (
              <div key={lead.id} className="rounded-xl border border-white/10 bg-black/40 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-[11px] text-sky-400 font-bold">{lead.id} • {lead.timeline}</span>
                    <h3 className="text-sm font-bold text-white">
                      {lead.unlocked ? lead.address : 'Protected NYC Parcel (Unlock to Reveal)'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleUnlock(lead.id)}
                    className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                      lead.unlocked
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-sky-600 text-white hover:bg-sky-500'
                    }`}
                  >
                    {lead.unlocked ? <Unlock className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
                    {lead.unlocked ? 'Unlocked' : 'Unlock Lead'}
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-[10px] text-slate-400 uppercase">Sell Value</p>
                    <p className="font-bold text-white">${(lead.saleEstimate / 1000).toFixed(0)}k</p>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-[10px] text-slate-400 uppercase">Seller Equity</p>
                    <p className="font-bold text-emerald-400">${(equity / 1000).toFixed(0)}k</p>
                  </div>
                  <div className="rounded-lg bg-white/5 p-2">
                    <p className="text-[10px] text-slate-400 uppercase">Total Deal Vol.</p>
                    <p className="font-bold text-sky-400">${(combinedGmv / 1000000).toFixed(2)}M</p>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  Buying Target: <strong className="text-slate-200">{lead.targetBorough}</strong> up to{' '}
                  <strong className="text-slate-200">${lead.targetBudget.toLocaleString()}</strong>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
