import React from 'react';
import {
  Check,
  IndianRupee,
  Minus,
  Plus,
  Power,
  ShieldCheck,
  Ticket,
  TrendingUp,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import type { VehicleType } from '../../types/parking';

export const VendorDashboard: React.FC = () => {
  const {
    vendors,
    activeVendorId,
    setActiveVendorId,
    activeVendor,
    vendorFacilities,
    vendorBookings,
    adjustSlotAvailability,
    updateHourlyRate,
    toggleFacilityOpen,
    updateBookingStatus,
  } = useAppState();

  const totalSlots = vendorFacilities.reduce(
    (sum, f) =>
      sum + f.slots['2W'].total + f.slots.Car.total + f.slots.SUV.total,
    0
  );
  const openSlots = vendorFacilities.reduce(
    (sum, f) =>
      sum +
      f.slots['2W'].available +
      f.slots.Car.available +
      f.slots.SUV.available,
    0
  );
  const occupancyPct =
    totalSlots > 0 ? Math.round(((totalSlots - openSlots) / totalSlots) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Vendor Identity Banner */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/25 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-amber-50 sm:text-xl">
              {activeVendor.businessName}
            </h1>
            {activeVendor.verified && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                <ShieldCheck className="h-3.5 w-3.5" />
                Verified Vendor
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-amber-200/60">
            Owner: {activeVendor.ownerName} • {activeVendor.phone} • Strict
            vendor-isolated view
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/25 bg-stone-900/75 px-3 py-1.5 text-xs text-amber-200">
          <span className="text-amber-300/80">Vendor:</span>
          <select
            aria-label="Select Vendor Account"
            value={activeVendorId}
            onChange={(e) => setActiveVendorId(e.target.value)}
            className="bg-transparent font-semibold text-amber-50 focus:outline-none"
          >
            {vendors.map((v) => (
              <option key={v.id} value={v.id} className="bg-stone-900 text-amber-50">
                {v.businessName}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Scoped KPIs */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="text-xs text-amber-200/60">Available Slots</p>
          <p className="mt-1 text-2xl font-extrabold text-amber-400">
            {openSlots}
            <span className="text-sm font-normal text-amber-200/50">
              /{totalSlots}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="text-xs text-amber-200/60">Occupancy</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-amber-50">
            {occupancyPct}%
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="text-xs text-amber-200/60">Scoped Bookings</p>
          <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-amber-50">
            {vendorBookings.length}
            <Ticket className="h-4 w-4 text-amber-400" />
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="text-xs text-amber-200/60">Monthly Earnings</p>
          <p className="mt-1 flex items-center text-2xl font-extrabold text-emerald-400">
            <IndianRupee className="h-5 w-5" />
            {activeVendor.monthlyEarnings.toLocaleString('en-IN')}
          </p>
        </div>
      </section>

      {/* Slot & Rate Controls per Facility */}
      <section className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amber-200/90">
          Your Parking Facilities ({vendorFacilities.length})
        </h2>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {vendorFacilities.map((fac) => (
            <div
              key={fac.id}
              className="rounded-2xl border border-amber-500/20 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-bold text-amber-50">{fac.name}</h3>
                  <p className="text-xs text-amber-200/60">{fac.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFacilityOpen(fac.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                    fac.isOpen
                      ? 'bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                      : 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {fac.isOpen ? 'Open' : 'Closed'}
                </button>
              </div>

              <div className="mt-4 space-y-2.5">
                {(['2W', 'Car', 'SUV'] as VehicleType[]).map((type) => {
                  const s = fac.slots[type];
                  return (
                    <div
                      key={type}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/15 bg-stone-900/75 px-3 py-2.5"
                    >
                      <div className="min-w-[80px]">
                        <span className="text-xs font-bold text-amber-50">
                          {type}
                        </span>
                        <p className="text-[11px] text-amber-200/60">
                          Cap: {s.total}
                        </p>
                      </div>

                      {/* Slot +/- */}
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => adjustSlotAvailability(fac.id, type, -1)}
                          className="rounded-lg border border-amber-500/25 bg-stone-950 p-1.5 text-amber-200 hover:border-amber-400"
                          aria-label={`Decrease ${type} slots`}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-16 text-center text-xs font-bold text-amber-300">
                          {s.available} open
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustSlotAvailability(fac.id, type, 1)}
                          className="rounded-lg border border-amber-500/25 bg-stone-950 p-1.5 text-amber-200 hover:border-amber-400"
                          aria-label={`Increase ${type} slots`}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Hourly Rate */}
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-amber-200/60">₹</span>
                        <input
                          type="number"
                          min={5}
                          max={500}
                          value={s.ratePerHr}
                          onChange={(e) =>
                            updateHourlyRate(
                              fac.id,
                              type,
                              Number(e.target.value) || 0
                            )
                          }
                          aria-label={`${type} hourly rate`}
                          className="w-14 rounded-lg border border-amber-500/25 bg-stone-950 px-2 py-1 text-right text-xs font-bold text-amber-50 focus:border-amber-400 focus:outline-none"
                        />
                        <span className="text-[11px] text-amber-200/60">/hr</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Scoped Incoming Bookings */}
      <section className="rounded-2xl border border-amber-500/20 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-amber-200/90">
          Incoming & Active Bookings
        </h2>
        <div className="space-y-2.5">
          {vendorBookings.length === 0 ? (
            <p className="text-xs text-amber-200/60">
              No bookings yet for this vendor.
            </p>
          ) : (
            vendorBookings.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/15 bg-stone-900/75 p-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-amber-400">
                      {b.id}
                    </span>
                    <span className="text-xs font-semibold text-amber-50">
                      {b.customerName}
                    </span>
                    <span className="rounded bg-stone-800 px-1.5 py-0.5 text-[10px] text-amber-200/80">
                      {b.vehicleType} • {b.vehicleNumber}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-amber-200/60">
                    {b.facilityName} • {b.startTime} ({b.durationHrs}h) • ₹
                    {b.totalAmount}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {b.status === 'pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'active')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-stone-950 hover:bg-emerald-400"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => updateBookingStatus(b.id, 'rejected')}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-xs font-bold text-rose-300 hover:bg-rose-500/25"
                      >
                        <X className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-amber-200">
                      {b.status}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
