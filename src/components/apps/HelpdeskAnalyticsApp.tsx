'use client';

import React, { useState } from 'react';
import { PieChart, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';

interface IncidentMetric {
  id: string;
  department: 'Engineering' | 'Sales' | 'Finance' | 'Operations';
  category: string;
  tickets: number;
  mttrMinutes: number;
  recurringDriver: boolean;
}

const METRICS: IncidentMetric[] = [
  { id: '1', department: 'Engineering', category: 'VPN / Zero-Trust Auth', tickets: 48, mttrMinutes: 22, recurringDriver: false },
  { id: '2', department: 'Sales', category: 'Printer & Network Drivers', tickets: 94, mttrMinutes: 64, recurringDriver: true },
  { id: '3', department: 'Finance', category: 'ERP License Provisioning', tickets: 31, mttrMinutes: 48, recurringDriver: false },
  { id: '4', department: 'Operations', category: 'Printer & Network Drivers', tickets: 72, mttrMinutes: 58, recurringDriver: true },
  { id: '5', department: 'Engineering', category: 'Docker / Local Env Sync', tickets: 29, mttrMinutes: 35, recurringDriver: false },
  { id: '6', department: 'Sales', category: 'CRM SSO Token Reset', tickets: 41, mttrMinutes: 19, recurringDriver: false },
];

export default function HelpdeskAnalyticsApp() {
  const [dept, setDept] = useState<string>('All');
  const [excludeOutliers, setExcludeOutliers] = useState(false);

  const visible = METRICS.filter(
    (m) => (dept === 'All' || m.department === dept) && (!excludeOutliers || !m.recurringDriver)
  );

  const totalTickets = visible.reduce((sum, m) => sum + m.tickets, 0);
  const avgMttr = visible.length
    ? Math.round(visible.reduce((sum, m) => sum + m.mttrMinutes, 0) / visible.length)
    : 0;
  const recurringCount = visible.filter((m) => m.recurringDriver).reduce((sum, m) => sum + m.tickets, 0);
  const recurringPct = totalTickets ? Math.round((recurringCount / totalTickets) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-slate-900/70 p-4 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-400">Department:</span>
          {['All', 'Engineering', 'Sales', 'Finance', 'Operations'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDept(d)}
              className={`rounded-full px-3 py-1 font-bold transition-colors ${
                dept === d ? 'bg-cyan-600 text-white' : 'bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        <label className="flex cursor-pointer items-center gap-2 font-semibold text-slate-300">
          <input
            type="checkbox"
            checked={excludeOutliers}
            onChange={(e) => setExcludeOutliers(e.target.checked)}
            className="accent-cyan-500"
          />
          Simulate Auto-Remediated Driver Issues
        </label>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Incident Volume</p>
          <p className="mt-1 text-2xl font-black text-white">{totalTickets}</p>
          <p className="mt-1 text-xs text-slate-400 flex items-center gap-1">
            <PieChart className="h-3.5 w-3.5 text-cyan-400" /> {visible.length} active queues
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Mean Time to Resolution</p>
          <p className="mt-1 text-2xl font-black text-cyan-400">{avgMttr} min</p>
          <p className="mt-1 text-xs text-emerald-400 flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" /> Target Benchmark: &le; 40 min
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-slate-900/70 p-4">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Recurring Driver Share</p>
          <p className="mt-1 text-2xl font-black text-amber-400">{recurringPct}%</p>
          <p className="mt-1 text-xs text-slate-400">Automated script opportunity</p>
        </div>
      </div>

      {/* Breakdown Bars */}
      <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 space-y-3.5">
        <h3 className="text-sm font-bold text-white">Departmental MTTR &amp; Bottleneck Breakdown</h3>
        {visible.map((row) => (
          <div key={row.id} className="rounded-xl border border-white/10 bg-black/40 p-3.5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-white/10 px-2 py-0.5 font-bold text-cyan-300">
                  {row.department}
                </span>
                <span className="font-bold text-white">{row.category}</span>
                {row.recurringDriver ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    <AlertTriangle className="h-3 w-3" /> Recurring Bottleneck
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" /> Within SLA
                  </span>
                )}
              </div>
              <span className="font-mono text-slate-300">
                {row.tickets} tickets • <strong>{row.mttrMinutes}m MTTR</strong>
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`h-full rounded-full ${
                  row.recurringDriver ? 'bg-amber-500' : 'bg-cyan-500'
                }`}
                style={{ width: `${Math.min(100, Math.round((row.mttrMinutes / 75) * 100))}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
