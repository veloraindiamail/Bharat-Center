import React, {useMemo, useState} from 'react';
import {ArrowUpRight, BarChart3, CheckCircle2, MapPin, TrendingUp} from 'lucide-react';
import type {CategorySlug} from '../data/mockCatalogue';
import type {MockParentOrder} from '../data/mockPreviewData';
import {ServiceCategoryIcon} from './ServiceCategoryIcon';

type AnalyticsRange = '7d' | '1m';

interface TrendPoint {
  label: string;
  fullLabel: string;
  orders: number;
  revenueInr: number;
}

interface ServiceMixItem {
  slug: CategorySlug;
  name: string;
  orders: number;
  revenueInr: number;
  barGradient: string;
}

interface RangeAnalyticsDataset {
  totalRevenueInr: number;
  revenueDelta: string;
  totalOrders: number;
  ordersDelta: string;
  avgOrderValueInr: number;
  completionRate: string;
  topState: string;
  topStateShare: string;
  points: TrendPoint[];
  serviceMix: ServiceMixItem[];
}

/**
 * Sample Milestone 1 Preview Analytics Datasets (7 Days & 1 Month).
 * Clearly labelled as sample preview data until live Firestore aggregation connects in Milestone 7.
 */
const ANALYTICS_DATA: Record<AnalyticsRange, RangeAnalyticsDataset> = {
  '7d': {
    totalRevenueInr: 16840,
    revenueDelta: '+18.4%',
    totalOrders: 62,
    ordersDelta: '+12.7%',
    avgOrderValueInr: 272,
    completionRate: '91.9%',
    topState: 'Uttar Pradesh',
    topStateShare: '24% of orders',
    points: [
      {label: 'Dec 4', fullLabel: 'Thu, 04 Dec', orders: 6, revenueInr: 1580},
      {label: 'Dec 5', fullLabel: 'Fri, 05 Dec', orders: 8, revenueInr: 2140},
      {label: 'Dec 6', fullLabel: 'Sat, 06 Dec', orders: 10, revenueInr: 2690},
      {label: 'Dec 7', fullLabel: 'Sun, 07 Dec', orders: 7, revenueInr: 1920},
      {label: 'Dec 8', fullLabel: 'Mon, 08 Dec', orders: 9, revenueInr: 2480},
      {label: 'Dec 9', fullLabel: 'Tue, 09 Dec', orders: 10, revenueInr: 2810},
      {label: 'Dec 10', fullLabel: 'Wed, 10 Dec', orders: 12, revenueInr: 3220},
    ],
    serviceMix: [
      {
        slug: 'pan-card',
        name: 'PAN Card',
        orders: 21,
        revenueInr: 4590,
        barGradient: 'from-[#2563EB] to-[#1D4ED8]',
      },
      {
        slug: 'gst',
        name: 'GST',
        orders: 11,
        revenueInr: 4280,
        barGradient: 'from-violet-600 to-purple-600',
      },
      {
        slug: 'passport',
        name: 'Passport',
        orders: 10,
        revenueInr: 3340,
        barGradient: 'from-[#4F46E5] to-[#1E3A8A]',
      },
      {
        slug: 'pf-epfo',
        name: 'PF / EPFO',
        orders: 10,
        revenueInr: 2790,
        barGradient: 'from-[#F59E0B] to-[#D97706]',
      },
      {
        slug: 'voter-id',
        name: 'Voter ID',
        orders: 10,
        revenueInr: 1840,
        barGradient: 'from-emerald-500 to-teal-600',
      },
    ],
  },
  '1m': {
    totalRevenueInr: 68420,
    revenueDelta: '+31.6%',
    totalOrders: 246,
    ordersDelta: '+26.2%',
    avgOrderValueInr: 278,
    completionRate: '94.3%',
    topState: 'Uttar Pradesh',
    topStateShare: '22% of orders',
    points: [
      {label: 'Nov 11–15', fullLabel: '11–15 Nov', orders: 31, revenueInr: 8420},
      {label: 'Nov 16–20', fullLabel: '16–20 Nov', orders: 36, revenueInr: 9850},
      {label: 'Nov 21–25', fullLabel: '21–25 Nov', orders: 41, revenueInr: 11340},
      {label: 'Nov 26–30', fullLabel: '26–30 Nov', orders: 38, revenueInr: 10680},
      {label: 'Dec 1–5', fullLabel: '01–05 Dec', orders: 47, revenueInr: 13210},
      {label: 'Dec 6–10', fullLabel: '06–10 Dec', orders: 53, revenueInr: 14920},
    ],
    serviceMix: [
      {
        slug: 'pan-card',
        name: 'PAN Card',
        orders: 82,
        revenueInr: 18460,
        barGradient: 'from-[#2563EB] to-[#1D4ED8]',
      },
      {
        slug: 'gst',
        name: 'GST',
        orders: 43,
        revenueInr: 17120,
        barGradient: 'from-violet-600 to-purple-600',
      },
      {
        slug: 'passport',
        name: 'Passport',
        orders: 41,
        revenueInr: 13940,
        barGradient: 'from-[#4F46E5] to-[#1E3A8A]',
      },
      {
        slug: 'pf-epfo',
        name: 'PF / EPFO',
        orders: 42,
        revenueInr: 11680,
        barGradient: 'from-[#F59E0B] to-[#D97706]',
      },
      {
        slug: 'voter-id',
        name: 'Voter ID',
        orders: 38,
        revenueInr: 7220,
        barGradient: 'from-emerald-500 to-teal-600',
      },
    ],
  },
};

function buildSmoothPath(coords: Array<{x: number; y: number}>): string {
  if (coords.length === 0) return '';
  if (coords.length === 1) return `M ${coords[0].x} ${coords[0].y}`;
  let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i];
    const p1 = coords[i + 1];
    const midX = ((p0.x + p1.x) / 2).toFixed(1);
    d += ` C ${midX} ${p0.y.toFixed(1)}, ${midX} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  return d;
}

interface AdminAnalyticsSectionProps {
  orders?: MockParentOrder[];
}

export const AdminAnalyticsSection: React.FC<AdminAnalyticsSectionProps> = ({orders = []}) => {
  const [range, setRange] = useState<AnalyticsRange>('7d');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const data = useMemo<RangeAnalyticsDataset>(() => {
    const base = ANALYTICS_DATA[range];
    // Fold newly created live orders (beyond baseline ORD-1001 & ORD-1002) into live analytics
    const newOrders = orders.filter((o) => o.id !== 'ORD-1001' && o.id !== 'ORD-1002');
    if (newOrders.length === 0) return base;

    const addedRevenue = newOrders.reduce((sum, o) => sum + o.totalSnapshotInr, 0);
    const addedChildren = newOrders.flatMap((o) => o.children);
    const addedOrderCount = addedChildren.length;

    const points = base.points.map((pt, idx) =>
      idx === base.points.length - 1
        ? {
            ...pt,
            label: range === '7d' ? 'Today' : pt.label,
            fullLabel: range === '7d' ? 'Today (Live)' : `${pt.fullLabel} + Live`,
            orders: pt.orders + addedOrderCount,
            revenueInr: pt.revenueInr + addedRevenue,
          }
        : pt
    );

    const serviceMix = base.serviceMix
      .map((item) => {
        const matching = addedChildren.filter((c) => c.categorySlug === item.slug);
        if (matching.length === 0) return item;
        const extraRev = matching.reduce((sum, c) => sum + c.feeSnapshotInr, 0);
        return {
          ...item,
          orders: item.orders + matching.length,
          revenueInr: item.revenueInr + extraRev,
        };
      })
      .sort((a, b) => b.revenueInr - a.revenueInr);

    const nextTotalRevenue = base.totalRevenueInr + addedRevenue;
    const nextTotalOrders = base.totalOrders + addedOrderCount;
    const avgOrderValueInr = Math.round(nextTotalRevenue / Math.max(1, nextTotalOrders));

    return {
      ...base,
      totalRevenueInr: nextTotalRevenue,
      totalOrders: nextTotalOrders,
      avgOrderValueInr,
      points,
      serviceMix,
    };
  }, [range, orders]);

  // Chart geometry inside responsive SVG viewBox
  const chartGeom = useMemo(() => {
    const width = 520;
    const height = 220;
    const padLeft = 46;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 34;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const maxRevenue = Math.max(...data.points.map((p) => p.revenueInr)) * 1.15;
    const maxOrders = Math.max(...data.points.map((p) => p.orders)) * 1.25;
    const stepX = innerW / Math.max(data.points.length, 1);

    const coords = data.points.map((pt, i) => {
      const x = padLeft + stepX * i + stepX / 2;
      const yRev = padTop + innerH - (pt.revenueInr / maxRevenue) * innerH;
      const barH = (pt.orders / maxOrders) * (innerH * 0.65);
      const yBar = padTop + innerH - barH;
      return {x, y: yRev, barH, yBar, pt};
    });

    const linePath = buildSmoothPath(coords.map(({x, y}) => ({x, y})));
    const baselineY = padTop + innerH;
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`
        : '';

    const yTicks = [0, 0.5, 1].map((ratio) => ({
      y: padTop + innerH - ratio * innerH,
      value: Math.round((maxRevenue * ratio) / 100) * 100,
    }));

    return {width, height, padLeft, padTop, innerH, baselineY, stepX, coords, linePath, areaPath, yTicks};
  }, [data.points]);

  const activeIndex = hoveredIdx !== null && hoveredIdx < data.points.length ? hoveredIdx : data.points.length - 1;
  const activePoint = data.points[activeIndex];

  const handleRangeChange = (next: AnalyticsRange) => {
    setRange(next);
    setHoveredIdx(null);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
      {/* LEFT HALF: Business & Revenue Growth Chart */}
      <section className="fintech-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                <TrendingUp className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-base font-bold text-[#0F172A]">Business & Revenue Growth</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Order volume & assistance revenue (₹) trends
            </p>
          </div>

          {/* Sleek Pill-Shaped Time Filter Toggle */}
          <div
            role="group"
            aria-label="Analytics timeframe"
            className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/90 p-1"
          >
            <button
              type="button"
              onClick={() => handleRangeChange('7d')}
              aria-pressed={range === '7d'}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                range === '7d'
                  ? 'bg-[#0F172A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              7 Days
            </button>
            <button
              type="button"
              onClick={() => handleRangeChange('1m')}
              aria-pressed={range === '1m'}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                range === '1m'
                  ? 'bg-[#0F172A] text-white shadow-xs'
                  : 'text-slate-600 hover:text-[#0F172A]'
              }`}
            >
              1 Month
            </button>
          </div>
        </div>

        {/* Dynamic Summary Metrics */}
        <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5">
          <div>
            <p className="text-[11px] font-medium text-slate-500">
              Revenue ({range === '7d' ? 'Last 7 Days' : 'Last 30 Days'})
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold text-[#0F172A] tabular-nums">
                ₹{data.totalRevenueInr.toLocaleString('en-IN')}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-100/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                {data.revenueDelta}
              </span>
            </div>
          </div>
          <div className="border-l border-slate-200 pl-3.5">
            <p className="text-[11px] font-medium text-slate-500">Order Volume</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold text-[#2563EB] tabular-nums">
                {data.totalOrders}
              </span>
              <span className="inline-flex items-center gap-0.5 rounded-full bg-blue-100/80 px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1D4ED8]">
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                {data.ordersDelta}
              </span>
            </div>
          </div>
        </div>

        {/* Interactive Point Readout & Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 rounded-lg bg-blue-50/70 border border-blue-100 px-2.5 py-1 text-[#0F172A]">
            <span className="font-semibold text-[#2563EB]">{activePoint.fullLabel}:</span>
            <span className="font-mono font-bold tabular-nums">
              ₹{activePoint.revenueInr.toLocaleString('en-IN')}
            </span>
            <span className="text-slate-400">·</span>
            <span className="font-mono text-slate-700 tabular-nums">{activePoint.orders} orders</span>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#2563EB]" />
              Revenue (₹)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-xs bg-blue-200" />
              Orders
            </span>
          </div>
        </div>

        {/* Responsive Interactive Area + Bar SVG Chart */}
        <div className="w-full overflow-hidden">
          <svg
            viewBox={`0 0 ${chartGeom.width} ${chartGeom.height}`}
            role="img"
            aria-label={`Business and revenue growth chart for ${range === '7d' ? '7 days' : '1 month'}`}
            className="h-52 w-full select-none"
          >
            <defs>
              <linearGradient id="bcRevenueAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" stopOpacity="0.24" />
                <stop offset="100%" stopColor="#2563EB" stopOpacity="0.01" />
              </linearGradient>
              <linearGradient id="bcOrderBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#93C5FD" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#DBEAFE" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            {/* Horizontal Grid Lines & Y-Axis Labels */}
            {chartGeom.yTicks.map((tick, idx) => (
              <g key={idx}>
                <line
                  x1={chartGeom.padLeft}
                  x2={chartGeom.width - 14}
                  y1={tick.y}
                  y2={tick.y}
                  stroke="#E2E8F0"
                  strokeDasharray={idx === 0 ? undefined : '4 4'}
                  strokeWidth="1"
                />
                <text
                  x={chartGeom.padLeft - 8}
                  y={tick.y + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {tick.value === 0
                    ? '₹0'
                    : tick.value >= 1000
                      ? `₹${(tick.value / 1000).toFixed(1).replace(/\.0$/, '')}k`
                      : `₹${tick.value}`}
                </text>
              </g>
            ))}

            {/* Background Order Volume Bars */}
            {chartGeom.coords.map((item, idx) => {
              const barWidth = Math.min(26, chartGeom.stepX * 0.42);
              const isSelected = idx === activeIndex;
              return (
                <rect
                  key={`bar-${item.pt.label}`}
                  x={item.x - barWidth / 2}
                  y={item.yBar}
                  width={barWidth}
                  height={item.barH}
                  rx="5"
                  fill={isSelected ? '#BFDBFE' : 'url(#bcOrderBarGrad)'}
                  className="transition-all duration-300"
                />
              );
            })}

            {/* Smooth Revenue Area Fill & Curve */}
            <path d={chartGeom.areaPath} fill="url(#bcRevenueAreaGrad)" />
            <path
              d={chartGeom.linePath}
              fill="none"
              stroke="#2563EB"
              strokeWidth="2.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Interactive Hit Areas, Nodes & X-Axis Labels */}
            {chartGeom.coords.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <g
                  key={item.pt.label}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  onClick={() => setHoveredIdx(idx)}
                  tabIndex={0}
                >
                  {/* Transparent column hit zone */}
                  <rect
                    x={item.x - chartGeom.stepX / 2}
                    y={chartGeom.padTop}
                    width={chartGeom.stepX}
                    height={chartGeom.innerH + 28}
                    fill="transparent"
                  />

                  {/* Subtle active vertical guide */}
                  {isSelected && (
                    <line
                      x1={item.x}
                      x2={item.x}
                      y1={item.y}
                      y2={chartGeom.baselineY}
                      stroke="#2563EB"
                      strokeOpacity="0.28"
                      strokeDasharray="3 3"
                      strokeWidth="1.25"
                    />
                  )}

                  {/* Outer glow ring for active point */}
                  {isSelected && (
                    <circle cx={item.x} cy={item.y} r="8" fill="#2563EB" fillOpacity="0.14" />
                  )}

                  {/* Data point dot */}
                  <circle
                    cx={item.x}
                    cy={item.y}
                    r={isSelected ? 4.5 : 3.2}
                    fill={isSelected ? '#F59E0B' : '#FFFFFF'}
                    stroke="#2563EB"
                    strokeWidth="2.2"
                  />

                  {/* X-axis label */}
                  <text
                    x={item.x}
                    y={chartGeom.height - 10}
                    textAnchor="middle"
                    className={`font-mono text-[10px] ${
                      isSelected ? 'fill-[#0F172A] font-bold' : 'fill-slate-500'
                    }`}
                  >
                    {item.pt.label}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* RIGHT HALF: Service Performance & Revenue Mix */}
      <section className="fintech-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
              </span>
              <h2 className="text-base font-bold text-[#0F172A]">Service Performance & Revenue Mix</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Share of orders & revenue by service ({range === '7d' ? '7 Days' : '1 Month'})
            </p>
          </div>
        </div>

        {/* Key Business KPIs Strip */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500 truncate">Avg. Order Value</p>
            <p className="mt-1 font-mono text-base sm:text-lg font-bold text-[#0F172A] tabular-nums">
              ₹{data.avgOrderValueInr}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 truncate">Per parent checkout</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span className="truncate">Completion Rate</span>
            </div>
            <p className="mt-1 font-mono text-base sm:text-lg font-bold text-emerald-700 tabular-nums">
              {data.completionRate}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 truncate">Team-side SLA</p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#2563EB]" aria-hidden="true" />
              <span className="truncate">Top State</span>
            </div>
            <p className="mt-1 text-xs sm:text-sm font-bold text-[#0F172A] leading-tight truncate">
              {data.topState}
            </p>
            <p className="mt-0.5 font-mono text-[10px] text-[#2563EB] truncate">
              {data.topStateShare}
            </p>
          </div>
        </div>

        {/* Service Revenue & Order Share Progress Bars */}
        <div className="space-y-3.5">
          {data.serviceMix.map((item) => {
            const revenuePct = Math.round((item.revenueInr / data.totalRevenueInr) * 100);
            const orderPct = Math.round((item.orders / data.totalOrders) * 100);
            return (
              <div key={item.slug} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ServiceCategoryIcon slug={item.slug} size="sm" />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-[13px] font-bold text-[#0F172A] truncate">
                        {item.name}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                        {item.orders} orders ({orderPct}%)
                      </p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs sm:text-[13px] font-bold text-[#0F172A] tabular-nums">
                      ₹{item.revenueInr.toLocaleString('en-IN')}
                    </p>
                    <p className="font-mono text-[10px] font-semibold text-[#2563EB] tabular-nums">
                      {revenuePct}% rev. share
                    </p>
                  </div>
                </div>
                <div
                  className="h-2 w-full overflow-hidden rounded-full bg-slate-100"
                  role="progressbar"
                  aria-valuenow={revenuePct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${item.name} revenue share ${revenuePct}%`}
                >
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${item.barGradient} transition-all duration-500`}
                    style={{width: `${revenuePct}%`}}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
