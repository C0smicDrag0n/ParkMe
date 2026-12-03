import React, { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Shield, X } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import type { Booking, ParkingFacility, VehicleType } from '../../types/parking';

interface BookingPreviewModalProps {
  facility: ParkingFacility | null;
  initialVehicleType: VehicleType;
  onClose: () => void;
}

const DURATION_OPTIONS = [1, 2, 3, 5];

export const BookingPreviewModal: React.FC<BookingPreviewModalProps> = ({
  facility,
  initialVehicleType,
  onClose,
}) => {
  const { createBooking } = useAppState();
  const [vehicleType, setVehicleType] = useState<VehicleType>(initialVehicleType);
  const [durationHrs, setDurationHrs] = useState<number>(2);
  const [vehicleNumber, setVehicleNumber] = useState<string>('KA-03-MN-4821');
  const [customerName, setCustomerName] = useState<string>('Ananya Sharma');
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  if (!facility) return null;

  const slotInfo = facility.slots[vehicleType];
  const totalAmount = slotInfo.ratePerHr * durationHrs;
  const canBook = facility.isOpen && slotInfo.available > 0;

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canBook) return;
    const booking = createBooking({
      facilityId: facility.id,
      vehicleType,
      durationHrs,
      vehicleNumber,
      customerName,
    });
    if (booking) {
      setConfirmedBooking(booking);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-lg rounded-t-2xl border border-amber-500/30 bg-stone-950 p-5 shadow-2xl sm:rounded-2xl sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
              {confirmedBooking ? 'Booking Confirmed' : 'Reserve Parking Slot'}
            </span>
            <h3 className="mt-0.5 text-lg font-bold text-amber-50">
              {facility.name}
            </h3>
            <p className="flex items-center gap-1 text-xs text-amber-200/60">
              <MapPin className="h-3.5 w-3.5 text-amber-400" />
              {facility.address}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-amber-200/60 hover:bg-stone-800 hover:text-amber-50"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {confirmedBooking ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4">
              <CheckCircle2 className="h-8 w-8 shrink-0 text-emerald-400" />
              <div>
                <p className="text-sm font-bold text-emerald-200">
                  Slot Reserved · {confirmedBooking.id}
                </p>
                <p className="text-xs text-emerald-200/70">
                  {confirmedBooking.vehicleType} ({confirmedBooking.vehicleNumber}) ·{' '}
                  {confirmedBooking.durationHrs} hrs · ₹{confirmedBooking.totalAmount}
                </p>
              </div>
            </div>
            <p className="text-xs text-amber-200/70">
              The available slot count has been updated live across both Customer
              and Vendor dashboards.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-stone-950 hover:bg-amber-400"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleConfirm} className="mt-5 space-y-4">
            {/* Vehicle Type */}
            <div>
              <label className="text-xs font-semibold text-amber-200/80">
                Vehicle Type
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(['2W', 'Car', 'SUV'] as VehicleType[]).map((type) => {
                  const info = facility.slots[type];
                  const active = vehicleType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVehicleType(type)}
                      className={`rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-50'
                          : 'border-amber-500/20 bg-stone-900/70 text-amber-200/70 hover:border-amber-500/40'
                      }`}
                    >
                      <div className="text-xs font-bold">{type}</div>
                      <div className="text-[11px] text-amber-300">
                        ₹{info.ratePerHr}/hr · {info.available} left
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration */}
            <div>
              <label className="text-xs font-semibold text-amber-200/80">
                Duration
              </label>
              <div className="mt-1.5 grid grid-cols-4 gap-2">
                {DURATION_OPTIONS.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDurationHrs(hrs)}
                    className={`flex items-center justify-center gap-1 rounded-xl border py-2 text-xs font-semibold transition ${
                      durationHrs === hrs
                        ? 'border-amber-400 bg-amber-500 text-stone-950'
                        : 'border-amber-500/20 bg-stone-900/70 text-amber-100/80 hover:border-amber-500/40'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            {/* Driver & Vehicle */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-amber-200/80">
                  Your Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-amber-500/20 bg-stone-900 px-3 py-2 text-sm text-amber-50 focus:border-amber-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-amber-200/80">
                  Vehicle Number
                </label>
                <input
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-amber-500/20 bg-stone-900 px-3 py-2 text-sm uppercase text-amber-50 focus:border-amber-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-stone-900/80 px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-amber-200/80">
                <Shield className="h-4 w-4 text-amber-400" />
                <span>UPI / Pay at Gate (Prototype)</span>
              </div>
              <div className="text-right">
                <span className="text-[11px] text-amber-200/60">Total</span>
                <p className="text-lg font-bold text-amber-400">₹{totalAmount}</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={!canBook}
              className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500"
            >
              {canBook
                ? `Confirm Booking · ₹${totalAmount}`
                : 'No Slots Available'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
