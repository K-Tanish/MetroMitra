import React from 'react';

export default function OperatorDashboard() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Maha-Metro · PITCMRL
            </p>
            <h1 className="text-2xl font-bold text-slate-900 mt-1">
              Operator Dashboard
            </h1>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-metro-purple/10 text-metro-purple">
              Maha-Metro
            </span>
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-metro-pink/10 text-metro-pink">
              PITCMRL
            </span>
          </div>
        </div>
        <p className="text-sm text-slate-600 mt-4">
          Operator dashboard shell ready (CP0). Metrics, charts, and campaign builder will be wired to AppStore in CP4-CP5.
        </p>
      </div>
    </div>
  );
}
