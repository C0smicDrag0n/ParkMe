import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Navigation,
  Search,
  Shield,
  Star,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { BENGALURU_AREAS } from '../../data/mockBengaluruParking';
import type { Booking, ParkingFacility, VehicleType } from '../../types/parking';

type CustomerStep =
  | 'where'
  | 'vehicle'
  | 'matches'
  | 'payment'
  | 'active'
  | 'bookings';

const DURATION_OPTIONS = [1, 2, 3, 5];

export const CustomerDashboard: React.FC = () => {
  const { facilities, bookings, createBooking, updateBookingStatus } =
    useAppState();

  const [step, setStep] = useState<CustomerStep>('where');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('Indiranagar');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');
  const [durationHrs, setDurationHrs] = useState<number>(2);
  const [vehicleNumber, setVehicleNumber] = useState<string>('KA-01-AB-1224');
  const [selectedFacility, setSelectedFacility] =
    useState<ParkingFacility | null>(null);
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm'>('GPay');
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);

  const [walletOpen, setWalletOpen] = useState(false);
  const [walletAmount, setWalletAmount] = useState<number>(500);
  const [walletProcessing, setWalletProcessing] = useState(false);

  // Filter most suitable spaces based on Screen 1 (area/query) + Screen 2 (vehicle availability)
  const matchedFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities
      .filter((f) => {
        const matchesArea =
          selectedArea === 'All Areas' || f.area === selectedArea;
        const matchesQuery =
          !q ||
          f.name.toLowerCase().includes(q) ||
          f.area.toLowerCase().includes(q) ||
          f.address.toLowerCase().includes(q);
        const hasCapacity = f.isOpen && f.slots[vehicleType].available > 0;
        return matchesArea && matchesQuery && hasCapacity;
      })
      .sort((a, b) => a.distanceKm - b.distanceKm);
  }, [facilities, searchQuery, selectedArea, vehicleType]);

  const activeBooking: Booking | undefined = useMemo(() => {
    if (activeBookingId) return bookings.find((b) => b.id === activeBookingId);
    return bookings.find((b) => b.status === 'active');
  }, [bookings, activeBookingId]);

  const handlePayNow = () => {
    if (!selectedFacility) return;
    const booking = createBooking({
      facilityId: selectedFacility.id,
      vehicleType,
      durationHrs,
      vehicleNumber,
      customerName: 'Ananya Sharma',
    });
    if (booking) {
      setActiveBookingId(booking.id);
      setStep('active');
    }
  };

  return (
    <div className="space-y-6">
      {/* Compact Header: My Bookings + Wallet */}
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
          NammaPark • Bengaluru
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep(step === 'bookings' ? 'where' : 'bookings')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold backdrop-blur-md transition ${
              step === 'bookings'
                ? 'border-amber-400 bg-amber-500 text-stone-950'
                : 'border-white/10 bg-stone-950/80 text-amber-100 hover:border-amber-500/40'
            }`}
          >
            My Bookings ({bookings.length})
          </button>

          <button
            type="button"
            onClick={() => {
              setWalletProcessing(false);
              setWalletOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-stone-950/80 px-3 py-1.5 text-xs font-semibold text-amber-50 backdrop-blur-md transition hover:border-amber-500/40"
          >
            <Wallet className="h-3.5 w-3.5 text-amber-400" />
            <span>₹450</span>
            <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-stone-950">
              +
            </span>
          </button>
        </div>
      </div>

      {/* SCREEN 1: Where are you going? */}
      {step === 'where' && (
        <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-stone-950/85 p-6 backdrop-blur-md sm:p-8">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            Step 1 of 3
          </p>
          <h1 className="mt-1 text-2xl font-bold text-amber-50">
            Where are you parking?
          </h1>
          <p className="mt-1 text-xs text-amber-200/60">
            Enter a Bengaluru destination or pick a hotspot below.
          </p>

          <div className="mt-5 space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search landmark, metro station, or road..."
                className="w-full rounded-xl border border-white/10 bg-stone-900/90 py-3 pl-10 pr-4 text-sm text-amber-50 placeholder:text-amber-200/40 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-amber-200/60">
                Popular Areas
              </p>
              <div className="flex flex-wrap gap-2">
                {BENGALURU_AREAS.map((area) => (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setSelectedArea(area)}
                    className={`rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                      selectedArea === area
                        ? 'border-amber-400 bg-amber-500 text-stone-950'
                        : 'border-white/10 bg-stone-900/70 text-amber-100/80 hover:border-amber-500/40'
                    }`}
                  >
                    {area}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setStep('vehicle')}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400"
            >
              <span>Next: Vehicle &amp; Duration</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 2: Vehicle & Duration */}
      {step === 'vehicle' && (
        <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-stone-950/85 p-6 backdrop-blur-md sm:p-8">
          <button
            type="button"
            onClick={() => setStep('where')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Change Location ({selectedArea})
          </button>

          <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            Step 2 of 3
          </p>
          <h1 className="mt-1 text-2xl font-bold text-amber-50">
            Vehicle &amp; Duration
          </h1>

          <div className="mt-5 space-y-5">
            <div>
              <label className="text-xs font-semibold text-amber-200/80">
                Select Vehicle
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2.5">
                {([
                  { type: '2W', icon: Bike, label: '2-Wheeler' },
                  { type: 'Car', icon: Car, label: 'Car' },
                  { type: 'SUV', icon: Truck, label: 'SUV' },
                ] as const).map(({ type, icon: Icon, label }) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setVehicleType(type)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3.5 transition ${
                      vehicleType === type
                        ? 'border-amber-400 bg-amber-500/20 text-amber-50'
                        : 'border-white/10 bg-stone-900/70 text-amber-200/70'
                    }`}
                  >
                    <Icon className="h-5 w-5 text-amber-400" />
                    <span className="text-xs font-bold">{label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-amber-200/80">
                How long?
              </label>
              <div className="mt-2 grid grid-cols-4 gap-2">
                {DURATION_OPTIONS.map((hrs) => (
                  <button
                    key={hrs}
                    type="button"
                    onClick={() => setDurationHrs(hrs)}
                    className={`flex items-center justify-center gap-1 rounded-xl border py-2.5 text-xs font-semibold transition ${
                      durationHrs === hrs
                        ? 'border-amber-400 bg-amber-500 text-stone-950'
                        : 'border-white/10 bg-stone-900/70 text-amber-100'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" />
                    {hrs}h
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-amber-200/80">
                Vehicle Number
              </label>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-white/10 bg-stone-900 px-3 py-2.5 text-sm uppercase text-amber-50 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setStep('matches')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-stone-950 transition hover:bg-amber-400"
            >
              <span>Find Best Spots</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* SCREEN 3: Filtered Most Suitable Spaces */}
      {step === 'matches' && (
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-stone-950/85 p-4 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setStep('vehicle')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
            >
              <ArrowLeft className="h-4 w-4" />
              Edit Preferences
            </button>
            <div className="text-xs text-amber-200/75">
              <strong className="text-amber-50">{selectedArea}</strong> •{' '}
              {vehicleType} • {durationHrs}h
            </div>
          </div>

          {matchedFacilities.length === 0 ? (
            <div className="rounded-2xl border border-white/10 bg-stone-950/85 p-8 text-center backdrop-blur-md">
              <p className="text-sm text-amber-200/75">
                No available {vehicleType} spots in {selectedArea}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedArea('All Areas');
                  setSearchQuery('');
                }}
                className="mt-3 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-stone-950"
              >
                Show All Bengaluru Areas
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {matchedFacilities.map((fac, idx) => {
                const slot = fac.slots[vehicleType];
                const total = slot.ratePerHr * durationHrs;
                return (
                  <div
                    key={fac.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-stone-950/85 p-4 backdrop-blur-md transition hover:border-amber-500/40"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        {idx === 0 && (
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-300">
                            Best Match
                          </span>
                        )}
                        <h3 className="text-sm font-bold text-amber-50">
                          {fac.name}
                        </h3>
                      </div>
                      <p className="flex items-center gap-2 text-xs text-amber-200/60">
                        <span className="inline-flex items-center gap-1">
                          <Navigation className="h-3 w-3 text-amber-400" />
                          {fac.distanceKm} km
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                          {fac.rating}
                        </span>
                        <span>•</span>
                        <span className="text-emerald-400">
                          {slot.available} open
                        </span>
                      </p>
                      <p className="flex items-center gap-1 text-[11px] text-amber-200/50">
                        <MapPin className="h-3 w-3 shrink-0" />
                        {fac.address}
                      </p>
                    </div>

                    <div className="ml-auto flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-lg font-bold text-amber-400">
                          ₹{total}
                        </p>
                        <p className="text-[11px] text-amber-200/55">
                          ₹{slot.ratePerHr}/hr
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFacility(fac);
                          setStep('payment');
                        }}
                        className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-amber-400"
                      >
                        Select
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SCREEN 4: Booking Summary & UPI Payment */}
      {step === 'payment' && selectedFacility && (
        <div className="mx-auto max-w-lg rounded-2xl border border-white/10 bg-stone-950/85 p-6 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setStep('matches')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Matches
          </button>

          <h2 className="text-lg font-bold text-amber-50">Confirm &amp; Pay</h2>
          <div className="mt-3 space-y-2 rounded-xl border border-white/10 bg-stone-900/75 p-4 text-xs">
            <div className="flex justify-between">
              <span className="text-amber-200/60">Parking Spot</span>
              <span className="font-semibold text-amber-50">
                {selectedFacility.name}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-200/60">Vehicle</span>
              <span className="font-semibold text-amber-50">
                {vehicleType} ({vehicleNumber})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-amber-200/60">Duration</span>
              <span className="font-semibold text-amber-50">
                {durationHrs} Hour{durationHrs > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
              <span className="text-amber-200">Total</span>
              <span className="text-amber-400">
                ₹{selectedFacility.slots[vehicleType].ratePerHr * durationHrs}
              </span>
            </div>
          </div>

          <div className="mt-5">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300/80">
              <CreditCard className="h-3.5 w-3.5" />
              Pay with UPI
            </label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(['GPay', 'PhonePe', 'Paytm'] as const).map((app) => (
                <button
                  key={app}
                  type="button"
                  onClick={() => setUpiApp(app)}
                  className={`rounded-xl border py-2.5 text-xs font-bold transition ${
                    upiApp === app
                      ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                      : 'border-white/10 bg-stone-900/70 text-amber-100'
                  }`}
                >
                  {app}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handlePayNow}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-sm font-bold text-stone-950 hover:bg-amber-400"
          >
            <Shield className="h-4 w-4" />
            Pay Now via {upiApp}
          </button>
        </div>
      )}

      {/* SCREEN 5: Booking Confirmed & Active Session */}
      {step === 'active' && activeBooking && (
        <div className="mx-auto max-w-md rounded-2xl border border-emerald-500/30 bg-stone-950/85 p-6 text-center backdrop-blur-md">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h2 className="mt-3 text-xl font-bold text-amber-50">
            Booking Confirmed!
          </h2>
          <p className="mt-1 text-xs text-amber-200/70">
            Booking ID:{' '}
            <strong className="text-amber-300">{activeBooking.id}</strong>
          </p>

          <div className="mt-5 rounded-xl border border-white/10 bg-stone-900/80 p-4">
            <p className="text-[11px] uppercase tracking-wider text-amber-200/60">
              Active Duration
            </p>
            <p className="mt-1 text-2xl font-extrabold text-amber-400">
              {activeBooking.durationHrs}:00:00
            </p>
            <p className="mt-1 text-xs text-amber-100">
              {activeBooking.facilityName} • {activeBooking.vehicleNumber}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                updateBookingStatus(activeBooking.id, 'completed');
                setStep('where');
              }}
              className="rounded-xl border border-white/15 bg-stone-900 py-2.5 text-xs font-bold text-amber-100 hover:bg-stone-800"
            >
              End Booking
            </button>
            <button
              type="button"
              onClick={() => setStep('where')}
              className="rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
            >
              New Search
            </button>
          </div>
        </div>
      )}

      {/* My Bookings View */}
      {step === 'bookings' && (
        <div className="mx-auto max-w-2xl space-y-3 rounded-2xl border border-white/10 bg-stone-950/85 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-200">
              My Bookings
            </h2>
            <button
              type="button"
              onClick={() => setStep('where')}
              className="text-xs font-semibold text-amber-400 hover:underline"
            >
              + New Booking
            </button>
          </div>
          {bookings.map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-stone-900/75 p-3"
            >
              <div>
                <p className="text-xs font-bold text-amber-50">
                  {b.facilityName} ({b.id})
                </p>
                <p className="text-[11px] text-amber-200/60">
                  {b.vehicleType} • {b.vehicleNumber} • {b.durationHrs}h • ₹
                  {b.totalAmount}
                </p>
              </div>
              <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-amber-300">
                {b.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Dummy Wallet Top-Up Modal */}
      {walletOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="w-full max-w-sm rounded-t-2xl border border-white/10 bg-stone-950 p-5 sm:rounded-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="h-5 w-5 text-amber-400" />
                <h3 className="text-base font-bold text-amber-50">
                  NammaPark Wallet
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWalletOpen(false)}
                className="rounded-lg p-1 text-amber-200/60 hover:bg-stone-800 hover:text-amber-50"
                aria-label="Close wallet modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-1 text-xs text-amber-200/60">
              Current Balance: <strong className="text-amber-300">₹450</strong>
            </p>

            {!walletProcessing ? (
              <div className="mt-4 space-y-4">
                <div className="grid grid-cols-4 gap-2">
                  {[100, 250, 500, 1000].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setWalletAmount(amt)}
                      className={`rounded-xl border py-2 text-xs font-bold transition ${
                        walletAmount === amt
                          ? 'border-amber-400 bg-amber-500 text-stone-950'
                          : 'border-white/10 bg-stone-900 text-amber-100'
                      }`}
                    >
                      ₹{amt}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setWalletProcessing(true)}
                  className="w-full rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
                >
                  Show UPI QR · ₹{walletAmount}
                </button>
              </div>
            ) : (
              <div className="mt-4 flex flex-col items-center space-y-3 text-center">
                <div className="rounded-xl bg-white p-3">
                  <svg
                    width="132"
                    height="132"
                    viewBox="0 0 132 132"
                    aria-label="Dummy UPI QR Code"
                  >
                    <rect width="132" height="132" fill="#ffffff" />
                    <rect x="8" y="8" width="32" height="32" fill="#111827" />
                    <rect x="14" y="14" width="20" height="20" fill="#ffffff" />
                    <rect x="19" y="19" width="10" height="10" fill="#111827" />
                    <rect x="92" y="8" width="32" height="32" fill="#111827" />
                    <rect x="98" y="14" width="20" height="20" fill="#ffffff" />
                    <rect x="103" y="19" width="10" height="10" fill="#111827" />
                    <rect x="8" y="92" width="32" height="32" fill="#111827" />
                    <rect x="14" y="98" width="20" height="20" fill="#ffffff" />
                    <rect x="19" y="103" width="10" height="10" fill="#111827" />
                    <rect x="52" y="16" width="10" height="10" fill="#111827" />
                    <rect x="68" y="28" width="12" height="12" fill="#111827" />
                    <rect x="48" y="48" width="16" height="16" fill="#111827" />
                    <rect x="72" y="54" width="12" height="12" fill="#111827" />
                    <rect x="18" y="56" width="12" height="12" fill="#111827" />
                    <rect x="96" y="60" width="14" height="14" fill="#111827" />
                    <rect x="54" y="82" width="14" height="14" fill="#111827" />
                    <rect x="80" y="92" width="18" height="10" fill="#111827" />
                    <rect x="104" y="104" width="14" height="14" fill="#111827" />
                  </svg>
                </div>

                <p className="text-xs font-semibold text-amber-200">
                  Scan with any UPI app • ₹{walletAmount}
                </p>
                <div className="w-full rounded-xl border border-amber-500/25 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
                  Still in processing… Waiting for UPI confirmation
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
