import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  Legend,
} from 'recharts';
import { LINE_COLORS } from '../../utils/metro';

export function OperatorCharts({
  dailyRidership,
  peakSplit,
  lineRidership,
  pinkPeakDirection,
  operatorFilter,
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Ridership by day */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Ridership by Day (Last 30 Days)</h3>
            <p className="text-xs text-slate-500">Daily trips stacked by metro line</p>
          </div>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyRidership} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#64748b' }} interval={4} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              {operatorFilter !== 'PITCMRL' && (
                <Bar dataKey="Purple" stackId="a" fill="#6D3FA3" radius={[0, 0, 0, 0]} />
              )}
              {operatorFilter !== 'PITCMRL' && (
                <Bar dataKey="Aqua" stackId="a" fill="#1BA8B8" radius={[0, 0, 0, 0]} />
              )}
              {operatorFilter !== 'Maha-Metro' && (
                <Bar dataKey="Pink" stackId="a" fill="#E0488B" radius={[4, 4, 0, 0]} />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 2. Ridership by line */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">Ridership by Line</h3>
          <p className="text-xs text-slate-500">Total simulated trips in selected scope</p>
        </div>
        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={lineRidership} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
              <XAxis dataKey="line" tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip
                formatter={(v) => [v.toLocaleString(), 'Trips']}
                contentStyle={{ fontSize: 12, borderRadius: 12 }}
              />
              <Bar dataKey="trips" radius={[8, 8, 0, 0]}>
                {lineRidership.map((entry) => (
                  <Cell key={entry.line} fill={LINE_COLORS[entry.line]?.hex || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. Peak vs Off-Peak Split */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="mb-3">
          <h3 className="text-sm font-bold text-slate-900">Peak vs. Off-Peak Split</h3>
          <p className="text-xs text-slate-500">Peak windows: 08:00–11:59 &amp; 17:00–20:59</p>
        </div>
        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={peakSplit} layout="vertical" margin={{ top: 8, right: 24, left: 10, bottom: 0 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis type="category" dataKey="label" tick={{ fontSize: 12, fill: '#334155', fontWeight: 600 }} width={80} />
              <Tooltip
                formatter={(v, _n, props) => [`${v.toLocaleString()} (${props.payload.pct}%)`, 'Trips']}
                contentStyle={{ fontSize: 12, borderRadius: 12 }}
              />
              <Bar dataKey="trips" radius={[0, 8, 8, 0]}>
                <Cell fill="#0f172a" />
                <Cell fill="#1BA8B8" />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="flex gap-4 mt-2 text-xs text-slate-600">
          {peakSplit.map((p) => (
            <span key={p.label}>
              <strong>{p.label}:</strong> {p.trips.toLocaleString()} ({p.pct}%)
            </span>
          ))}
        </div>
      </div>

      {/* 4. Peak Direction Split on Pink Line (Hinjewadi) */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Peak Direction Split (Pink Line · Hinjewadi)
            </h3>
            <p className="text-xs text-slate-500">
              Morning vs. evening directional skew at peak hours
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white bg-metro-pink shrink-0">
            PITCMRL
          </span>
        </div>

        {pinkPeakDirection.total === 0 ? (
          <div className="h-52 flex items-center justify-center text-xs text-slate-500 text-center px-4">
            Switch to PITCMRL or All lines to view Pink Line peak direction split.
          </div>
        ) : (
          <>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={pinkPeakDirection.bars} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <XAxis dataKey="period" tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }} />
                  <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
                  <Tooltip contentStyle={{ fontSize: 12, borderRadius: 12 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="Towards Hinjewadi" fill="#E0488B" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Away from Hinjewadi" fill="#6D3FA3" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="text-xs text-slate-600 mt-2">
              Reverse-direction capacity opportunity: only{' '}
              <strong>{pinkPeakDirection.amReversePct}%</strong> of morning peak rides go away from Hinjewadi.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
