'use client';

import React, { useState } from 'react';
import { TrendingUp, Download } from 'lucide-react';

interface SalesRecord {
  month: string;
  region: 'North America' | 'Europe' | 'APAC';
  category: 'Enterprise SaaS' | 'Hardware' | 'Advisory';
  revenue: number;
  marginPct: number;
  orders: number;
}

const DATASET: SalesRecord[] = [
  { month: 'Jan', region: 'North America', category: 'Enterprise SaaS', revenue: 142000, marginPct: 78, orders: 310 },
  { month: 'Feb', region: 'North America', category: 'Hardware', revenue: 118000, marginPct: 44, orders: 420 },
  { month: 'Mar', region: 'Europe', category: 'Enterprise SaaS', revenue: 164000, marginPct: 81, orders: 355 },
  { month: 'Apr', region: 'APAC', category: 'Advisory', revenue: 98000, marginPct: 68, orders: 190 },
  { month: 'May', region: 'North America', category: 'Enterprise SaaS', revenue: 189000, marginPct: 82, orders: 410 },
  { month: 'Jun', region: 'Europe', category: 'Hardware', revenue: 151000, marginPct: 47, orders: 515 },
  { month: 'Jul', region: 'APAC', category: 'Enterprise SaaS', revenue: 173000, marginPct: 79, orders: 390 },
  { month: 'Aug', region: 'North America', category: 'Advisory', revenue: 212000, marginPct: 72, orders: 440 },
];

export default function SalesAnalyticsApp() {
  const [region, setRegion] = useState<string>('All');
  const [category, setCategory] = useState<string>('All');

  const filtered = DATASET.filter(
    (r) => (region === 'All' || r.region === region) && (category === 'All' || r.category === category)
  );

  const totalRevenue = filtered.reduce((sum, r) => sum + r.revenue, 0);
  const totalOrders = filtered.reduce((sum, r) => sum + r.orders, 0);
  const avgMargin = filtered.length
    ? (filtered.reduce((sum, r) => sum + r.marginPct, 0) / filtered.length).toFixed(1)
    : '0.0';
  const maxRev = Math.max(...filtered.map((r) => r.revenue), 1);

  const handleExportCsv = () => {
    const header = 'Month,Region,Category,Revenue,MarginPct,Orders\n';
    const body = filtered
      .map((r) => `${r.month},${r.region},${r.category},${r.revenue},${r.marginPct},${r.orders}`)
      .join('\n');
    const blob = new Blob([header + body], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'sales-cohort-analytics.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-400">Region:</span>
          {['All', 'North America', 'Europe', 'APAC'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRegion(r)}
              className={`rounded-full px-3 py-1 font-bold transition-colors ${
                region === r ? 'bg-purple-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-400">Cohort:</span>
          {['All', 'Enterprise SaaS', 'Hardware', 'Advisory'].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full px-3 py-1 font-bold transition-colors ${
                category === c ? 'bg-sky-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {c}
            </button>
          ))}
          <button
            type="button"
            onClick={handleExportCsv}
            className="flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-bold text-white hover:bg-white/15"
          >
            <Download className="h-3 w-3" /> Export CSV
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-purple-500/20 bg-slate-900/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Aggregated Revenue</p>
          <p className="mt-1 text-2xl font-black text-white">${totalRevenue.toLocaleString()}</p>
          <p className="mt-1 text-xs text-emerald-400 flex items-center gap-1">
            <TrendingUp className="h-3.5 w-3.5" /> +18.4% YoY Cohort Velocity
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Gross Margin Avg</p>
          <p className="mt-1 text-2xl font-black text-purple-400">{avgMargin}%</p>
          <p className="mt-1 text-xs text-slate-400">Weighted across {filtered.length} periods</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Processed Orders</p>
          <p className="mt-1 text-2xl font-black text-sky-400">{totalOrders.toLocaleString()}</p>
          <p className="mt-1 text-xs text-slate-400">SQL GROUP BY Cohort Slice</p>
        </div>
      </div>

      {/* Seasonality Bar Chart */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
        <h3 className="text-sm font-bold text-white">Monthly Revenue Seasonality &amp; Margin Curve</h3>
        {filtered.length === 0 ? (
          <p className="py-8 text-center text-xs text-slate-400">No records match the selected region &amp; cohort.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3 items-end h-52 pt-4">
            {filtered.map((item) => {
              const heightPct = Math.max(16, Math.round((item.revenue / maxRev) * 100));
              return (
                <div key={item.month} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[10px] font-mono text-purple-300">
                    ${Math.round(item.revenue / 1000)}k
                  </span>
                  <div
                    className="w-full max-w-[44px] rounded-t-lg bg-gradient-to-t from-purple-600 to-sky-400 transition-all duration-300"
                    style={{ height: `${heightPct}%` }}
                    title={`${item.month}: $${item.revenue.toLocaleString()} (${item.marginPct}% margin)`}
                  />
                  <span className="text-xs font-bold text-white">{item.month}</span>
                  <span className="text-[10px] text-slate-400">{item.marginPct}% GM</span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
