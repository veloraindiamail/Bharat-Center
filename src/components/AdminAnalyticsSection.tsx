import React, {useMemo, useState} from 'react';
import {ArrowDownRight, ArrowUpRight, BarChart3, CheckCircle2, MapPin, TrendingUp} from 'lucide-react';
import type {CategorySlug} from '../data/mockCatalogue';
import type {MockParentOrder} from '../data/mockPreviewData';
import {ServiceCategoryIcon} from './ServiceCategoryIcon';

type AnalyticsRange = '7d' | '1m';

interface TrendPoint {
  key: string;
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
  revenueDelta: string | null;
  revenueDeltaPositive: boolean;
  totalOrders: number;
  totalServices: number;
  ordersDelta: string | null;
  ordersDeltaPositive: boolean;
  paidOrderCount: number;
  avgOrderValueInr: number;
  completionRate: string;
  topState: string;
  topStateShare: string;
  points: TrendPoint[];
  serviceMix: ServiceMixItem[];
}

const SERVICE_META: Record<CategorySlug, {name: string; barGradient: string}> = {
  'pan-card': {name: 'PAN Card', barGradient: 'from-[#2563EB] to-[#1D4ED8]'},
  'voter-id': {name: 'Voter ID', barGradient: 'from-emerald-500 to-teal-600'},
  passport: {name: 'Passport', barGradient: 'from-[#4F46E5] to-[#1E3A8A]'},
  'pf-epfo': {name: 'PF / EPFO', barGradient: 'from-[#F59E0B] to-[#D97706]'},
  gst: {name: 'GST', barGradient: 'from-violet-600 to-purple-600'},
};

function isValidCategorySlug(slug: string): slug is CategorySlug {
  return slug in SERVICE_META;
}

function isPaidOrder(order: MockParentOrder): boolean {
  return order.paymentStatus === 'Paid' || order.paymentStatus === 'Verified Paid';
}

function getOrderTimestampMs(order: MockParentOrder): number | null {
  if (typeof order.createdAtMs === 'number' && Number.isFinite(order.createdAtMs) && order.createdAtMs > 0) {
    return order.createdAtMs;
  }
  if (order.createdAt) {
    const parsed = Date.parse(order.createdAt);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return null;
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function toLocalDayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatShortDate(date: Date): string {
  const month = date.toLocaleString('en-US', {month: 'short'});
  return `${month} ${date.getDate()}`;
}

function formatFullDate(date: Date): string {
  const weekday = date.toLocaleString('en-US', {weekday: 'short'});
  const day = String(date.getDate()).padStart(2, '0');
  const month = date.toLocaleString('en-US', {month: 'short'});
  return `${weekday}, ${day} ${month}`;
}

function computeDelta(current: number, previous: number): {text: string; positive: boolean} | null {
  if (previous <= 0) return null;
  const pct = ((current - previous) / previous) * 100;
  const rounded = Math.round(pct * 10) / 10;
  return {
    text: `${rounded >= 0 ? '+' : ''}${rounded}%`,
    positive: rounded >= 0,
  };
}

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
    const todayStart = startOfLocalDay(new Date());
    const todayMs = todayStart.getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    const windowDays = range === '7d' ? 7 : 30;
    const rangeStartMs = todayMs - (windowDays - 1) * dayMs;
    const rangeEndMs = todayMs + dayMs; // exclusive
    const prevStartMs = rangeStartMs - windowDays * dayMs;

    const ordersInRange: MockParentOrder[] = [];
    const prevOrdersInRange: MockParentOrder[] = [];

    for (const order of orders) {
      const ts = getOrderTimestampMs(order);
      if (ts === null) continue;
      if (ts >= rangeStartMs && ts < rangeEndMs) {
        ordersInRange.push(order);
      } else if (ts >= prevStartMs && ts < rangeStartMs) {
        prevOrdersInRange.push(order);
      }
    }

    const paidOrdersInRange = ordersInRange.filter(isPaidOrder);
    const prevPaidOrdersInRange = prevOrdersInRange.filter(isPaidOrder);

    const totalRevenueInr = paidOrdersInRange.reduce(
      (sum, o) => sum + (Number(o.totalSnapshotInr) || 0),
      0
    );
    const prevRevenueInr = prevPaidOrdersInRange.reduce(
      (sum, o) => sum + (Number(o.totalSnapshotInr) || 0),
      0
    );

    const totalOrders = ordersInRange.length;
    const prevTotalOrders = prevOrdersInRange.length;

    const allChildrenInRange = ordersInRange.flatMap((o) => o.children);
    const totalServices = allChildrenInRange.length;
    const completedChildrenCount = allChildrenInRange.filter((c) => c.status === 'Completed').length;

    const avgOrderValueInr =
      paidOrdersInRange.length > 0 ? Math.round(totalRevenueInr / paidOrdersInRange.length) : 0;

    const completionRatePct =
      totalServices > 0 ? Math.round((completedChildrenCount / totalServices) * 1000) / 10 : 0;
    const completionRate =
      totalServices === 0
        ? '0%'
        : Number.isInteger(completionRatePct)
          ? `${completionRatePct}%`
          : `${completionRatePct.toFixed(1)}%`;

    // Real Top State from actual order locations
    const stateCounts = new Map<string, number>();
    for (const order of ordersInRange) {
      const st = order.customerState?.trim();
      if (!st) continue;
      stateCounts.set(st, (stateCounts.get(st) ?? 0) + 1);
    }

    let topState = '—';
    let topStateShare = 'No orders yet';
    if (stateCounts.size > 0 && totalOrders > 0) {
      let bestState = '';
      let bestCount = 0;
      for (const [st, count] of stateCounts.entries()) {
        if (count > bestCount) {
          bestState = st;
          bestCount = count;
        }
      }
      topState = bestState;
      const pct = Math.round((bestCount / totalOrders) * 100);
      topStateShare = `${pct}% of orders`;
    }

    // Build real date-grouped trend buckets
    let points: TrendPoint[] = [];
    if (range === '7d') {
      const bucketsByKey = new Map<string, TrendPoint>();
      for (let i = 6; i >= 0; i--) {
        const d = new Date(todayMs - i * dayMs);
        const key = toLocalDayKey(d);
        const isToday = i === 0;
        const pt: TrendPoint = {
          key,
          label: isToday ? 'Today' : formatShortDate(d),
          fullLabel: isToday ? 'Today (Live)' : formatFullDate(d),
          orders: 0,
          revenueInr: 0,
        };
        bucketsByKey.set(key, pt);
        points.push(pt);
      }

      for (const order of ordersInRange) {
        const ts = getOrderTimestampMs(order);
        if (ts === null) continue;
        const key = toLocalDayKey(new Date(ts));
        const bucket = bucketsByKey.get(key);
        if (!bucket) continue;
        bucket.orders += 1;
        if (isPaidOrder(order)) {
          bucket.revenueInr += Number(order.totalSnapshotInr) || 0;
        }
      }
    } else {
      // 1 Month: 6 buckets of 5 days each ending today
      const bucketRanges: Array<{startMs: number; endMs: number; pt: TrendPoint}> = [];
      for (let b = 0; b < 6; b++) {
        const startOffsetDays = (5 - b) * 5 + 4;
        const endOffsetDays = (5 - b) * 5;
        const bStartDate = new Date(todayMs - startOffsetDays * dayMs);
        const bEndDate = new Date(todayMs - endOffsetDays * dayMs);
        const isLast = b === 5;
        const startLabel = formatShortDate(bStartDate);
        const endLabel = formatShortDate(bEndDate);
        const pt: TrendPoint = {
          key: `b-${b}`,
          label: isLast ? `${bStartDate.getDate()}–Today` : `${bStartDate.getDate()}–${bEndDate.getDate()} ${bEndDate.toLocaleString('en-US', {month: 'short'})}`,
          fullLabel: isLast ? `${startLabel} – Today (Live)` : `${startLabel} – ${endLabel}`,
          orders: 0,
          revenueInr: 0,
        };
        bucketRanges.push({
          startMs: bStartDate.getTime(),
          endMs: bEndDate.getTime() + dayMs,
          pt,
        });
        points.push(pt);
      }

      for (const order of ordersInRange) {
        const ts = getOrderTimestampMs(order);
        if (ts === null) continue;
        const found = bucketRanges.find((r) => ts >= r.startMs && ts < r.endMs);
        if (!found) continue;
        found.pt.orders += 1;
        if (isPaidOrder(order)) {
          found.pt.revenueInr += Number(order.totalSnapshotInr) || 0;
        }
      }
    }

    // Real Service Performance & Revenue Mix strictly from actual child orders
    const mixMap = new Map<CategorySlug, {orders: number; revenueInr: number}>();
    for (const order of ordersInRange) {
      const paid = isPaidOrder(order);
      for (const child of order.children) {
        const slug: CategorySlug = isValidCategorySlug(child.categorySlug)
          ? child.categorySlug
          : 'pan-card';
        const prev = mixMap.get(slug) ?? {orders: 0, revenueInr: 0};
        prev.orders += 1;
        if (paid) {
          prev.revenueInr += Number(child.feeSnapshotInr) || 0;
        }
        mixMap.set(slug, prev);
      }
    }

    const serviceMix: ServiceMixItem[] = Array.from(mixMap.entries())
      .map(([slug, stats]) => ({
        slug,
        name: SERVICE_META[slug].name,
        orders: stats.orders,
        revenueInr: stats.revenueInr,
        barGradient: SERVICE_META[slug].barGradient,
      }))
      .sort((a, b) => b.revenueInr - a.revenueInr || b.orders - a.orders);

    const revDelta = computeDelta(totalRevenueInr, prevRevenueInr);
    const ordDelta = computeDelta(totalOrders, prevTotalOrders);

    return {
      totalRevenueInr,
      revenueDelta: revDelta?.text ?? null,
      revenueDeltaPositive: revDelta?.positive ?? true,
      totalOrders,
      totalServices,
      ordersDelta: ordDelta?.text ?? null,
      ordersDeltaPositive: ordDelta?.positive ?? true,
      paidOrderCount: paidOrdersInRange.length,
      avgOrderValueInr,
      completionRate,
      topState,
      topStateShare,
      points,
      serviceMix,
    };
  }, [range, orders]);

  // Chart geometry inside responsive SVG viewBox (safe when all values are 0)
  const chartGeom = useMemo(() => {
    const width = 520;
    const height = 220;
    const padLeft = 46;
    const padRight = 18;
    const padTop = 18;
    const padBottom = 34;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const rawMaxRev = Math.max(0, ...data.points.map((p) => p.revenueInr));
    const rawMaxOrders = Math.max(0, ...data.points.map((p) => p.orders));
    const maxRevenue = rawMaxRev > 0 ? rawMaxRev * 1.15 : 100;
    const maxOrders = rawMaxOrders > 0 ? rawMaxOrders * 1.25 : 1;
    const stepX = innerW / Math.max(data.points.length, 1);

    const coords = data.points.map((pt, i) => {
      const x = padLeft + stepX * i + stepX / 2;
      const yRev = padTop + innerH - (pt.revenueInr / maxRevenue) * innerH;
      const barH = pt.orders > 0 ? (pt.orders / maxOrders) * (innerH * 0.65) : 0;
      const yBar = padTop + innerH - barH;
      return {x, y: yRev, barH, yBar, pt};
    });

    const linePath = buildSmoothPath(coords.map(({x, y}) => ({x, y})));
    const baselineY = padTop + innerH;
    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${baselineY} L ${coords[0].x.toFixed(1)} ${baselineY} Z`
        : '';

    const yTicks =
      rawMaxRev === 0
        ? [
            {y: padTop + innerH, value: 0},
            {y: padTop + innerH * 0.5, value: 50},
            {y: padTop, value: 100},
          ]
        : [0, 0.5, 1].map((ratio) => ({
            y: padTop + innerH - ratio * innerH,
            value: Math.round(maxRevenue * ratio),
          }));

    return {width, height, padLeft, padTop, innerH, baselineY, stepX, coords, linePath, areaPath, yTicks};
  }, [data.points]);

  const activeIndex =
    hoveredIdx !== null && hoveredIdx < data.points.length ? hoveredIdx : data.points.length - 1;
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
              <h2 className="text-base font-bold text-[#0F172A]">Business &amp; Revenue Growth</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Live order volume &amp; assistance revenue (₹) trends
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
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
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
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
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
              {data.revenueDelta && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    data.revenueDeltaPositive
                      ? 'bg-emerald-100/80 text-emerald-700'
                      : 'bg-red-100/80 text-red-700'
                  }`}
                >
                  {data.revenueDeltaPositive ? (
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                  )}
                  {data.revenueDelta}
                </span>
              )}
            </div>
          </div>
          <div className="border-l border-slate-200 pl-3.5">
            <p className="text-[11px] font-medium text-slate-500">Order Volume</p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-xl font-bold text-[#2563EB] tabular-nums">
                {data.totalOrders}
              </span>
              {data.ordersDelta && (
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    data.ordersDeltaPositive
                      ? 'bg-blue-100/80 text-[#1D4ED8]'
                      : 'bg-red-100/80 text-red-700'
                  }`}
                >
                  {data.ordersDeltaPositive ? (
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  ) : (
                    <ArrowDownRight className="h-3 w-3" aria-hidden="true" />
                  )}
                  {data.ordersDelta}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Interactive Point Readout & Legend */}
        {activePoint && (
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 rounded-lg bg-blue-50/70 border border-blue-100 px-2.5 py-1 text-[#0F172A]">
              <span className="font-semibold text-[#2563EB]">{activePoint.fullLabel}:</span>
              <span className="font-mono font-bold tabular-nums">
                ₹{activePoint.revenueInr.toLocaleString('en-IN')}
              </span>
              <span className="text-slate-400">·</span>
              <span className="font-mono text-slate-700 tabular-nums">
                {activePoint.orders} {activePoint.orders === 1 ? 'order' : 'orders'}
              </span>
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
        )}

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
                  key={`bar-${item.pt.key}`}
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
                  key={item.pt.key}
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
              <h2 className="text-base font-bold text-[#0F172A]">Service Performance &amp; Revenue Mix</h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Live share of orders &amp; revenue by service ({range === '7d' ? '7 Days' : '1 Month'})
            </p>
          </div>
        </div>

        {/* Key Business KPIs Strip */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <p className="text-[11px] font-medium text-slate-500 truncate">Avg. Order Value</p>
            <p className="mt-1 font-mono text-base sm:text-lg font-bold text-[#0F172A] tabular-nums">
              ₹{data.avgOrderValueInr.toLocaleString('en-IN')}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 truncate">
              {data.paidOrderCount === 1 ? '1 paid order' : `${data.paidOrderCount} paid orders`}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
            <div className="flex items-center gap-1 text-[11px] font-medium text-slate-500">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" aria-hidden="true" />
              <span className="truncate">Completion Rate</span>
            </div>
            <p className="mt-1 font-mono text-base sm:text-lg font-bold text-emerald-700 tabular-nums">
              {data.completionRate}
            </p>
            <p className="mt-0.5 text-[10px] text-slate-500 truncate">Completed / Total</p>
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

        {/* Service Revenue & Order Share Progress Bars (Real Data Only) */}
        {data.serviceMix.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center">
            <BarChart3 className="h-7 w-7 text-slate-300" aria-hidden="true" />
            <p className="mt-2.5 text-sm font-semibold text-[#0F172A]">
              No orders in this period yet
            </p>
            <p className="mt-1 text-xs text-slate-500 max-w-xs">
              Live per-service order counts and revenue share bars will appear here automatically as orders arrive.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {data.serviceMix.map((item) => {
              const revenuePct =
                data.totalRevenueInr > 0
                  ? Math.round((item.revenueInr / data.totalRevenueInr) * 100)
                  : 0;
              const orderPct =
                data.totalServices > 0
                  ? Math.round((item.orders / data.totalServices) * 100)
                  : 0;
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
                          {item.orders} {item.orders === 1 ? 'order' : 'orders'} ({orderPct}%)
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
        )}
      </section>
    </div>
  );
};
