'use client';

import React, { useMemo, useState } from 'react';

interface TicketRow {
  id: number;
  category: string;
  priority: 'Low' | 'Medium' | 'High';
  resolutionHours: number;
  department: string;
  status: string;
}

const HELPDESK_TICKETS: TicketRow[] = [
  { id: 1, category: 'Password Reset', priority: 'Low', resolutionHours: 1, department: 'HR', status: 'Closed' },
  { id: 2, category: 'Network Issue', priority: 'High', resolutionHours: 5, department: 'Finance', status: 'Closed' },
  { id: 3, category: 'Software Install', priority: 'Medium', resolutionHours: 2, department: 'Marketing', status: 'Closed' },
  { id: 4, category: 'Email Problem', priority: 'Medium', resolutionHours: 3, department: 'Sales', status: 'Closed' },
  { id: 5, category: 'Printer Issue', priority: 'Low', resolutionHours: 1, department: 'HR', status: 'Closed' },
  { id: 6, category: 'Network Issue', priority: 'High', resolutionHours: 6, department: 'IT', status: 'Closed' },
  { id: 7, category: 'Password Reset', priority: 'Low', resolutionHours: 1, department: 'Finance', status: 'Closed' },
  { id: 8, category: 'Hardware Issue', priority: 'High', resolutionHours: 8, department: 'Operations', status: 'Closed' },
  { id: 9, category: 'Software Install', priority: 'Medium', resolutionHours: 2, department: 'IT', status: 'Closed' },
  { id: 10, category: 'Email Problem', priority: 'Medium', resolutionHours: 4, department: 'Marketing', status: 'Closed' },
  { id: 11, category: 'Password Reset', priority: 'Low', resolutionHours: 1, department: 'Sales', status: 'Closed' },
  { id: 12, category: 'Network Issue', priority: 'High', resolutionHours: 7, department: 'Operations', status: 'Closed' },
  { id: 13, category: 'Printer Issue', priority: 'Low', resolutionHours: 2, department: 'Finance', status: 'Closed' },
  { id: 14, category: 'Hardware Issue', priority: 'High', resolutionHours: 9, department: 'IT', status: 'Closed' },
  { id: 15, category: 'Software Install', priority: 'Medium', resolutionHours: 3, department: 'HR', status: 'Closed' },
  { id: 16, category: 'Email Problem', priority: 'Medium', resolutionHours: 4, department: 'Operations', status: 'Closed' },
  { id: 17, category: 'Password Reset', priority: 'Low', resolutionHours: 1, department: 'Marketing', status: 'Closed' },
  { id: 18, category: 'Network Issue', priority: 'High', resolutionHours: 6, department: 'Sales', status: 'Closed' },
  { id: 19, category: 'Hardware Issue', priority: 'High', resolutionHours: 10, department: 'Finance', status: 'Closed' },
  { id: 20, category: 'Printer Issue', priority: 'Low', resolutionHours: 2, department: 'IT', status: 'Closed' },
];

const TICKET_SCRIPT = `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("helpdesk_tickets.csv")
print("Total Tickets:", len(df))
print("Average Resolution Time:", df["Resolution_Hours"].mean())

issue_counts = df["Issue_Category"].value_counts()
ave_resolution_by_issue = df.groupby("Issue_Category")["Resolution_Hours"].mean().sort_values(ascending=False)

issue_counts.plot(kind="bar")
plt.title("Help Desk Tickets by Issue Category")
plt.show()

ave_resolution_by_issue.plot(kind="bar")
plt.title("Average Resolution Time by Issue Category")
plt.show()`;

export default function HelpdeskAnalyticsApp() {
  const [deptFilter, setDeptFilter] = useState('All');
  const [showCode, setShowCode] = useState(false);

  const departments = ['All', 'HR', 'Finance', 'Marketing', 'Sales', 'IT', 'Operations'];

  const filtered = useMemo(
    () => HELPDESK_TICKETS.filter((t) => deptFilter === 'All' || t.department === deptFilter),
    [deptFilter]
  );

  const avgResolution = filtered.length
    ? (filtered.reduce((s, t) => s + t.resolutionHours, 0) / filtered.length).toFixed(2)
    : '0.00';

  const issueCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    filtered.forEach((t) => {
      counts[t.category] = (counts[t.category] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  const avgByIssue = useMemo(() => {
    const groups: Record<string, { sum: number; count: number }> = {};
    filtered.forEach((t) => {
      groups[t.category] = groups[t.category] || { sum: 0, count: 0 };
      groups[t.category].sum += t.resolutionHours;
      groups[t.category].count += 1;
    });
    return Object.entries(groups)
      .map(([cat, { sum, count }]) => [cat, Number((sum / count).toFixed(2))] as const)
      .sort((a, b) => b[1] - a[1]);
  }, [filtered]);

  const maxCount = Math.max(...issueCounts.map(([, c]) => c), 1);
  const maxHours = Math.max(...avgByIssue.map(([, h]) => h), 1);

  return (
    <div className="min-h-full bg-slate-50 text-slate-900 py-6 px-4">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-700">
              <span>ticket_analysis.py</span>
              <span className="rounded bg-cyan-100 px-2 py-0.5">Python · Pandas · Matplotlib</span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              IT Help Desk Ticket Analytics (helpdesk_tickets.csv)
            </h1>
          </div>
          <button
            type="button"
            onClick={() => setShowCode((s) => !s)}
            className="rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-mono font-bold text-slate-800 hover:bg-slate-200"
          >
            {showCode ? 'Hide ticket_analysis.py' : 'View ticket_analysis.py'}
          </button>
        </div>

        {showCode && (
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs font-mono text-cyan-300 shadow-md">
            {TICKET_SCRIPT}
          </pre>
        )}

        {/* Department Filter */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-2 text-xs">
          <span className="font-bold text-slate-600 mr-1">Department:</span>
          {departments.map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => setDeptFilter(d)}
              className={`rounded-full px-3 py-1 font-bold ${
                deptFilter === d
                  ? 'bg-cyan-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {/* Basic Metrics matching ticket_analysis.py */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-mono text-slate-500">len(df) — Total Tickets</div>
            <div className="mt-1 text-3xl font-black text-slate-900">{filtered.length}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-mono text-slate-500">
              df[&quot;Resolution_Hours&quot;].mean()
            </div>
            <div className="mt-1 text-3xl font-black text-cyan-700">{avgResolution} hrs</div>
          </div>
        </div>

        {/* Two Matplotlib-style Bar Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              Help Desk Tickets by Issue Category (issue_counts.plot(kind=&quot;bar&quot;))
            </h2>
            <div className="grid grid-cols-6 gap-2 items-end h-44 border-b border-l border-slate-300 px-3 pt-4 pb-1">
              {issueCounts.map(([cat, count]) => (
                <div key={cat} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[11px] font-mono font-bold text-slate-700">{count}</span>
                  <div
                    className="w-full max-w-[36px] bg-[#1f77b4] rounded-t-xs"
                    style={{ height: `${Math.round((count / maxCount) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-2 text-center text-[10px] text-slate-600">
              {issueCounts.map(([cat]) => (
                <span key={cat} className="truncate" title={cat}>
                  {cat}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900">
              Average Resolution Time by Issue Category (Hours)
            </h2>
            <div className="grid grid-cols-6 gap-2 items-end h-44 border-b border-l border-slate-300 px-3 pt-4 pb-1">
              {avgByIssue.map(([cat, hrs]) => (
                <div key={cat} className="flex flex-col items-center justify-end h-full gap-1">
                  <span className="text-[11px] font-mono font-bold text-slate-700">{hrs}h</span>
                  <div
                    className="w-full max-w-[36px] bg-[#1f77b4] rounded-t-xs"
                    style={{ height: `${Math.round((hrs / maxHours) * 100)}%` }}
                  />
                </div>
              ))}
            </div>
            <div className="grid grid-cols-6 gap-2 text-center text-[10px] text-slate-600">
              {avgByIssue.map(([cat]) => (
                <span key={cat} className="truncate" title={cat}>
                  {cat}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Full CSV Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold font-mono text-slate-900">helpdesk_tickets.csv</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-mono">
                  <th className="py-2 pr-3">Ticket_ID</th>
                  <th className="py-2 pr-3">Issue_Category</th>
                  <th className="py-2 pr-3">Priority</th>
                  <th className="py-2 pr-3">Resolution_Hours</th>
                  <th className="py-2 pr-3">Department</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="py-1.5 pr-3 font-mono">{t.id}</td>
                    <td className="py-1.5 pr-3 font-medium">{t.category}</td>
                    <td className="py-1.5 pr-3">{t.priority}</td>
                    <td className="py-1.5 pr-3 font-mono">{t.resolutionHours}</td>
                    <td className="py-1.5 pr-3">{t.department}</td>
                    <td className="py-1.5 text-emerald-700 font-semibold">{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
