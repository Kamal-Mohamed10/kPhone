'use client';

import React, { useMemo, useState } from 'react';
import { SALES_CSV_DATA } from '@/data/salesCsvData';

const PYTHON_SOURCE = `import pandas as pd
import matplotlib.pyplot as plt

df = pd.read_csv("sales.csv")
print(df.head())

# Top 5 products by Total Revenue
top_products = df.groupby("Item Type")["Total Revenue"].sum().sort_values(ascending=False).head(5)
print("Top 5 Products:\\n", top_products)

# Monthly sales trends by Ship Date
df["Ship Date"] = pd.to_datetime(df["Ship Date"])
df["Month"] = df["Ship Date"].dt.to_period("M")
monthly_sales = df.groupby("Month")["Total Revenue"].sum()
monthly_sales.plot()
plt.title("Monthly Sales")
plt.show()`;

function toYearMonth(shipDate: string) {
  const [m, , y] = shipDate.split('/');
  return `${y}-${m.padStart(2, '0')}`;
}

export default function SalesAnalyticsApp() {
  const [regionFilter, setRegionFilter] = useState<string>('All');
  const [channelFilter, setChannelFilter] = useState<string>('All');
  const [showCode, setShowCode] = useState(false);

  const regions = useMemo(
    () => ['All', ...Array.from(new Set(SALES_CSV_DATA.map((r) => r.region))).sort()],
    []
  );

  const filtered = useMemo(
    () =>
      SALES_CSV_DATA.filter(
        (r) =>
          (regionFilter === 'All' || r.region === regionFilter) &&
          (channelFilter === 'All' || r.channel === channelFilter)
      ),
    [regionFilter, channelFilter]
  );

  const totalRevenue = filtered.reduce((s, r) => s + r.totalRevenue, 0);
  const totalProfit = filtered.reduce((s, r) => s + r.totalProfit, 0);
  const totalUnits = filtered.reduce((s, r) => s + r.unitsSold, 0);

  const top5Products = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.forEach((r) => {
      map[r.itemType] = (map[r.itemType] || 0) + r.totalRevenue;
    });
    return Object.entries(map)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [filtered]);

  const monthlySeries = useMemo(() => {
    const map: Record<string, number> = {};
    filtered.forEach((r) => {
      const ym = toYearMonth(r.shipDate);
      map[ym] = (map[ym] || 0) + r.totalRevenue;
    });
    return Object.entries(map).sort((a, b) => a[0].localeCompare(b[0]));
  }, [filtered]);

  const maxProductRev = Math.max(...top5Products.map(([, v]) => v), 1);
  const maxMonthRev = Math.max(...monthlySeries.map(([, v]) => v), 1);

  return (
    <div className="min-h-full bg-slate-50 text-slate-900 py-6 px-4">
      <div className="mx-auto max-w-6xl space-y-6">
        {/* Python / Pandas Script Header */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-purple-700">
              <span>sales_analysis.py</span>
              <span className="rounded bg-purple-100 px-2 py-0.5">Python · Pandas · Matplotlib</span>
            </div>
            <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
              Sales Performance Analysis ({filtered.length} / {SALES_CSV_DATA.length} rows from sales.csv)
            </h1>
          </div>

          <button
            type="button"
            onClick={() => setShowCode((s) => !s)}
            className="rounded-lg border border-slate-300 bg-slate-100 px-3.5 py-2 text-xs font-mono font-bold text-slate-800 hover:bg-slate-200"
          >
            {showCode ? 'Hide sales_analysis.py' : 'View sales_analysis.py'}
          </button>
        </div>

        {showCode && (
          <pre className="overflow-x-auto rounded-xl bg-slate-900 p-4 text-xs font-mono text-emerald-300 shadow-md">
            {PYTHON_SOURCE}
          </pre>
        )}

        {/* Filters */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs flex flex-wrap items-center gap-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-600">Region:</span>
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium"
            >
              {regions.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-600">Sales Channel:</span>
            {['All', 'Online', 'Offline'].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => setChannelFilter(ch)}
                className={`rounded-full px-3 py-1 font-bold ${
                  channelFilter === ch
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-bold uppercase text-slate-500">Total Revenue</div>
            <div className="mt-1 text-2xl font-black text-slate-900">
              ${totalRevenue.toLocaleString('en-US', { maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-bold uppercase text-slate-500">Total Profit</div>
            <div className="mt-1 text-2xl font-black text-emerald-700">
              ${totalProfit.toLocaleString('en-US', { maximumFractionDigits: 2 })}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="text-xs font-bold uppercase text-slate-500">Units Sold</div>
            <div className="mt-1 text-2xl font-black text-purple-700">
              {totalUnits.toLocaleString()}
            </div>
          </div>
        </div>

        {/* Top 5 Products + Matplotlib Monthly Sales Plot */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 font-mono">
              top_products = df.groupby(&quot;Item Type&quot;)[&quot;Total Revenue&quot;].sum().head(5)
            </h2>
            <div className="space-y-3">
              {top5Products.map(([name, val]) => (
                <div key={name} className="space-y-1 text-xs">
                  <div className="flex justify-between font-semibold">
                    <span>{name}</span>
                    <span className="font-mono">${val.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-purple-600"
                      style={{ width: `${Math.round((val / maxProductRev) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Matplotlib-style Monthly Sales Chart */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Monthly Sales (plt.show())</h2>
              <span className="text-[11px] font-mono text-slate-500">{monthlySeries.length} months</span>
            </div>
            <div className="border border-slate-300 bg-white p-3 rounded-lg">
              <svg viewBox="0 0 600 180" className="w-full h-44">
                <line x1="30" y1="155" x2="585" y2="155" stroke="#94a3b8" strokeWidth="1" />
                <line x1="30" y1="15" x2="30" y2="155" stroke="#94a3b8" strokeWidth="1" />
                {monthlySeries.length > 1 && (
                  <polyline
                    fill="none"
                    stroke="#1f77b4"
                    strokeWidth="2"
                    points={monthlySeries
                      .map(([, val], idx) => {
                        const x = 35 + (idx / Math.max(monthlySeries.length - 1, 1)) * 540;
                        const y = 150 - (val / maxMonthRev) * 130;
                        return `${x.toFixed(1)},${y.toFixed(1)}`;
                      })
                      .join(' ')}
                  />
                )}
              </svg>
              <div className="flex justify-between text-[10px] font-mono text-slate-500 px-2">
                <span>{monthlySeries[0]?.[0] || ''}</span>
                <span>Ship Date (Month)</span>
                <span>{monthlySeries[monthlySeries.length - 1]?.[0] || ''}</span>
              </div>
            </div>
          </div>
        </div>

        {/* df.head() Table */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold font-mono text-slate-900">df.head(8) — sales.csv</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 font-mono">
                  <th className="py-2 pr-3">Region</th>
                  <th className="py-2 pr-3">Country</th>
                  <th className="py-2 pr-3">Item Type</th>
                  <th className="py-2 pr-3">Channel</th>
                  <th className="py-2 pr-3">Ship Date</th>
                  <th className="py-2 pr-3">Units</th>
                  <th className="py-2">Total Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.slice(0, 8).map((row) => (
                  <tr key={row.orderId} className="hover:bg-slate-50">
                    <td className="py-2 pr-3">{row.region}</td>
                    <td className="py-2 pr-3 font-medium">{row.country}</td>
                    <td className="py-2 pr-3">{row.itemType}</td>
                    <td className="py-2 pr-3">{row.channel}</td>
                    <td className="py-2 pr-3 font-mono">{row.shipDate}</td>
                    <td className="py-2 pr-3 font-mono">{row.unitsSold.toLocaleString()}</td>
                    <td className="py-2 font-mono font-bold text-slate-900">
                      ${row.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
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
