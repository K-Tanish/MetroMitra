import React, { useMemo, useState } from 'react';
import { useAppStore } from '../store/AppStore';
import { LINE_COLORS, TARGET_LABELS } from '../utils/metro';

export default function BrandPortal() {
  const { state, addBrandOffer } = useAppStore();

  const activeStations = useMemo(
    () => state.stations.filter((s) => s.active),
    [state.stations]
  );

  const [brand, setBrand] = useState('');
  const [discountPct, setDiscountPct] = useState(15);
  const [station, setStation] = useState(activeStations[0]?.name || 'Deccan Gymkhana');
  const [pointsCost, setPointsCost] = useState(100);
  const [target, setTarget] = useState('all');
  const [description, setDescription] = useState('');
  const [submittedOffer, setSubmittedOffer] = useState(null);

  const brandOffers = useMemo(
    () => state.offers.filter((o) => o.createdBy === 'brand'),
    [state.offers]
  );

  const redemptionCountByOfferId = useMemo(() => {
    const counts = {};
    for (const r of state.redemptions) {
      counts[r.offerId] = (counts[r.offerId] || 0) + 1;
    }
    return counts;
  }, [state.redemptions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!brand.trim()) return;
    const created = addBrandOffer({
      brand,
      discountPct,
      station,
      description,
      pointsCost,
      target,
    });
    setSubmittedOffer(created);
    setBrand('');
    setDescription('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Minimal Brand Offer Submission Form */}
      <div className="lg:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-metro-aqua">
          Partner Merchant Portal
        </p>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
          Submit a Local Offer
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Local shops near Pune Metro stations can publish rewards directly into the commuter wallet.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="brand-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Brand / Shop Name
            </label>
            <input
              id="brand-name"
              type="text"
              required
              placeholder="e.g. Vaishali Coffee Corner"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-metro-aqua"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="brand-discount" className="block text-xs font-semibold text-slate-700 mb-1">
                Discount %
              </label>
              <input
                id="brand-discount"
                type="number"
                min={5}
                max={80}
                step={5}
                required
                value={discountPct}
                onChange={(e) => setDiscountPct(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-metro-aqua"
              />
            </div>

            <div>
              <label htmlFor="brand-points" className="block text-xs font-semibold text-slate-700 mb-1">
                Points Cost
              </label>
              <input
                id="brand-points"
                type="number"
                min={20}
                max={500}
                step={10}
                required
                value={pointsCost}
                onChange={(e) => setPointsCost(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-metro-aqua"
              />
            </div>
          </div>

          <div>
            <label htmlFor="brand-station" className="block text-xs font-semibold text-slate-700 mb-1">
              Nearest Metro Station
            </label>
            <select
              id="brand-station"
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-metro-aqua"
            >
              {activeStations.map((s) => (
                <option key={s.id} value={s.name}>
                  [{s.line}] {s.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="brand-target" className="block text-xs font-semibold text-slate-700 mb-1">
              Audience
            </label>
            <select
              id="brand-target"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-metro-aqua"
            >
              <option value="all">All metro riders</option>
              <option value="off-peak">Off-peak riders</option>
              <option value="new-pink">Pink Line explorers</option>
              <option value="lapsed">Win-back (lapsed riders)</option>
            </select>
          </div>

          <div>
            <label htmlFor="brand-desc" className="block text-xs font-semibold text-slate-700 mb-1">
              Short Offer Note (optional)
            </label>
            <input
              id="brand-desc"
              type="text"
              placeholder="e.g. Valid on filter coffee & snacks before 5 PM"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-metro-aqua"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm py-2.5 shadow-sm transition-colors cursor-pointer"
          >
            Publish Offer to Commuter Wallet
          </button>

          {submittedOffer && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-900">
              <span className="font-bold">Published!</span> {submittedOffer.brand} ({submittedOffer.discountPct}% off near {submittedOffer.station}) is now live in <code className="font-mono">/app</code> Rewards.
            </div>
          )}
        </form>
      </div>

      {/* Live Merchant Offers List */}
      <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 shadow-sm p-6">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Live Local Shop Offers
            </h2>
            <p className="text-xs text-slate-500">
              Fictional Pune station-area merchants + offers submitted here
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-bold">
            {brandOffers.length} offers
          </span>
        </div>

        <div className="space-y-3">
          {brandOffers.map((offer) => {
            const lineStyle = LINE_COLORS[offer.line] || LINE_COLORS.Aqua;
            const redemptions = redemptionCountByOfferId[offer.id] || 0;
            return (
              <div
                key={offer.id}
                className="rounded-2xl border border-slate-200 p-4 flex items-start justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white ${lineStyle.bg}`}
                    >
                      {offer.line} · {offer.station}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-slate-100 text-slate-600">
                      {TARGET_LABELS[offer.target] || offer.target}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{offer.brand}</h3>
                  <p className="text-xs text-slate-600">{offer.description}</p>
                </div>

                <div className="text-right shrink-0 space-y-1">
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-extrabold">
                    {offer.discountPct}% OFF
                  </span>
                  <p className="text-[11px] text-slate-500">{offer.pointsCost} pts</p>
                  <p className="text-[11px] font-bold text-slate-800">
                    {redemptions} redeemed
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
