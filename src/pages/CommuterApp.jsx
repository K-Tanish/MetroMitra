import React from 'react';

export default function CommuterApp() {
  return (
    <div className="py-6 px-4 flex justify-center">
      <div className="w-[390px] max-w-full min-h-[760px] bg-white rounded-[2.25rem] shadow-xl border border-slate-200 overflow-hidden flex flex-col">
        <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
              Pune Metro Commuter
            </p>
            <h1 className="text-base font-bold">Rewards Wallet</h1>
          </div>
          <div className="flex gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-metro-purple" />
            <span className="w-2.5 h-2.5 rounded-full bg-metro-aqua" />
            <span className="w-2.5 h-2.5 rounded-full bg-metro-pink" />
          </div>
        </div>

        <div className="flex-1 p-5 flex flex-col gap-4">
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 shadow-sm">
            <p className="text-xs font-medium text-slate-500">Status</p>
            <p className="text-sm font-semibold text-slate-800 mt-1">
              Commuter app shell ready (CP0). Seed data will load in CP1.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-white bg-metro-purple">
              Purple Line
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-white bg-metro-aqua">
              Aqua Line
            </span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold text-white bg-metro-pink">
              Pink Line
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
