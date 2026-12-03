import React, { useMemo, useState } from 'react';
import { LINE_COLORS, TARGET_LABELS } from '../../utils/metro';

const TARGET_OPTIONS = [
  { value: 'off-peak', label: 'Off-peak riders (11:00–16:30)' },
  { value: 'reverse-direction', label: 'Reverse-direction riders (anti-peak)' },
  { value: 'lapsed', label: 'Lapsed riders (no trip 14+ days)' },
  { value: 'new-pink', label: 'New Pink Line riders' },
];

const WINDOW_PRESETS = [
  'Off-peak (11:00–16:30)',
  'Reverse Peak (AM away / PM towards Hinjewadi)',
  'All day',
  'Weekends only',
];

export function CampaignBuilderPanel({
  stations,
  campaigns,
  offers,
  redemptions,
  operatorFilter,
  onLaunchCampaign,
}) {
  const [operator, setOperator] = useState(
    operatorFilter === 'PITCMRL' ? 'PITCMRL' : 'PITCMRL'
  );
  const [line, setLine] = useState('Pink');
  const [station, setStation] = useState('Hinjewadi Phase I');
  const [discountPct, setDiscountPct] = useState(20);
  const [timeWindow, setTimeWindow] = useState('Off-peak (11:00–16:30)');
  const [target, setTarget] = useState('reverse-direction');
  const [pointsCost, setPointsCost] = useState(100);
  const [brandName, setBrandName] = useState('');
  const [launchedNotice, setLaunchedNotice] = useState(null);

  const availableLines = useMemo(() => {
    return operator === 'PITCMRL' ? ['Pink'] : ['Purple', 'Aqua'];
  }, [operator]);

  const stationOptions = useMemo(() => {
    return stations.filter((s) => s.active && s.line === line);
  }, [stations, line]);

  const handleOperatorChange = (nextOp) => {
    setOperator(nextOp);
    const nextLine = nextOp === 'PITCMRL' ? 'Pink' : 'Purple';
    setLine(nextLine);
    const firstSt = stations.find((s) => s.active && s.line === nextLine);
    setStation(firstSt?.name || '');
  };

  const handleLineChange = (nextLine) => {
    setLine(nextLine);
    const firstSt = stations.find((s) => s.active && s.line === nextLine);
    setStation(firstSt?.name || '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const res = onLaunchCampaign({
      operator,
      line,
      station,
      discountPct: Number(discountPct),
      window: timeWindow,
      target,
      pointsCost: Number(pointsCost),
      brandName,
    });
    setLaunchedNotice(
      `Launched "${res.campaign.name}" — now live in matching commuters' Rewards wallet!`
    );
    setBrandName('');
  };

  const redemptionsByCampaignId = useMemo(() => {
    const offerToCampaign = {};
    for (const o of offers) {
      if (o.campaignId) offerToCampaign[o.id] = o.campaignId;
    }
    const counts = {};
    for (const r of redemptions) {
      const campId = offerToCampaign[r.offerId];
      if (campId) {
        counts[campId] = (counts[campId] || 0) + 1;
      }
    }
    return counts;
  }, [offers, redemptions]);

  const filteredCampaigns = useMemo(() => {
    if (operatorFilter === 'All lines') return campaigns;
    return campaigns.filter((c) => c.operator === operatorFilter);
  }, [campaigns, operatorFilter]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Campaign Builder Form */}
      <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">Campaign Builder</h2>
            <p className="text-xs text-slate-500">
              Launch a targeted offer directly to matching commuter wallets
            </p>
          </div>
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-900 text-white">
            Live Loop
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Operator
              </label>
              <select
                value={operator}
                onChange={(e) => handleOperatorChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-metro-pink"
              >
                <option value="PITCMRL">PITCMRL (Pink)</option>
                <option value="Maha-Metro">Maha-Metro (Purple/Aqua)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Line
              </label>
              <select
                value={line}
                onChange={(e) => handleLineChange(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-metro-pink"
              >
                {availableLines.map((l) => (
                  <option key={l} value={l}>
                    {l} Line
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Station / Hub
            </label>
            <select
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-metro-pink"
            >
              <option value={`${line} Line All Stations`}>All {line} Line Stations</option>
              {stationOptions.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Discount %
              </label>
              <input
                type="number"
                min={5}
                max={80}
                step={5}
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-metro-pink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Points Cost
              </label>
              <input
                type="number"
                min={10}
                max={1000}
                step={10}
                value={pointsCost}
                onChange={(e) => setPointsCost(e.target.value)}
                required
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-metro-pink"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Time Window
            </label>
            <select
              value={timeWindow}
              onChange={(e) => setTimeWindow(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-metro-pink"
            >
              {WINDOW_PRESETS.map((w) => (
                <option key={w} value={w}>
                  {w}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target Rider Segment
            </label>
            <select
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white focus:outline-none focus:ring-2 focus:ring-metro-pink"
            >
              {TARGET_OPTIONS.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Offer / Partner Title (optional)
            </label>
            <input
              type="text"
              placeholder="e.g. Reverse-Commute Coffee Perk (Fictional)"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-metro-pink"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-metro-pink hover:opacity-95 text-white font-bold text-xs py-2.5 shadow-sm transition-opacity cursor-pointer"
          >
            Launch Campaign &amp; Push to Wallet
          </button>

          {launchedNotice && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-900 font-medium">
              {launchedNotice}
            </div>
          )}
        </form>
      </div>

      {/* Active Campaigns & Live Redemption Performance */}
      <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Active Campaigns &amp; Performance
            </h2>
            <p className="text-xs text-slate-500">
              Redemptions update live when commuters redeem in /app
            </p>
          </div>
          <span className="text-xs font-bold text-slate-600">
            {filteredCampaigns.length} active
          </span>
        </div>

        <div className="overflow-x-auto flex-1">
          {filteredCampaigns.length === 0 ? (
            <p className="text-xs text-slate-500 py-8 text-center">
              No campaigns for this operator yet. Launch one on the left!
            </p>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-400">
                  <th className="py-2 pr-3">Campaign</th>
                  <th className="py-2 pr-3">Line / Station</th>
                  <th className="py-2 pr-3">Target</th>
                  <th className="py-2 pr-3">Offer</th>
                  <th className="py-2 text-right">Redemptions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredCampaigns.map((camp) => {
                  const lineStyle = LINE_COLORS[camp.line] || LINE_COLORS.Purple;
                  const count = redemptionsByCampaignId[camp.id] || 0;
                  return (
                    <tr key={camp.id} className="hover:bg-slate-50/70">
                      <td className="py-2.5 pr-3">
                        <p className="font-bold text-slate-900">{camp.name}</p>
                        <p className="text-[11px] text-slate-500">
                          {camp.operator} · {camp.window}
                        </p>
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${lineStyle.bg}`}
                        >
                          {camp.line}
                        </span>
                        <p className="text-[11px] text-slate-600 mt-0.5">{camp.station}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-slate-600">
                        {TARGET_LABELS[camp.target] || camp.target}
                      </td>
                      <td className="py-2.5 pr-3 font-bold text-amber-700">
                        {camp.discountPct}% off
                      </td>
                      <td className="py-2.5 text-right">
                        <span className="inline-flex items-center justify-center min-w-8 px-2.5 py-1 rounded-full bg-slate-900 text-white font-extrabold">
                          {count}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
