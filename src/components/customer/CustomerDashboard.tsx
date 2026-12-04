import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bike,
  Car,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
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

type CustomerStep = 'list' | 'configure' | 'payment' | 'active' | 'bookings';

const DURATION_OPTIONS = [1, 2, 3, 5];

export const CustomerDashboard: React.FC = () => {
  const { facilities, bookings, createBooking, updateBookingStatus } =
    useAppState();

  const [step, setStep] = useState<CustomerStep>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('All Areas');
  const [selectedFacility, setSelectedFacility] =
    useState<ParkingFacility | null>(null);
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');
  const [durationHrs, setDurationHrs] = useState<number>(1);
  const [vehicleNumber, setVehicleNumber] = useState<string>('KA-01-AB-1224');
  const [upiApp, setUpiApp] = useState<'GPay' | 'PhonePe' | 'Paytm'>('GPay');
  const [activeBookingId, setActiveBookingId] = useState<string | null>(null);

  const [walletOpen, setWalletOpen] = useState(false);
  const [walletAmount, setWalletAmount] = useState<number>(500);
  const [walletProcessing, setWalletProcessing] = useState(false);

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((f) => {
      const matchesArea =
        selectedArea === 'All Areas' || f.area === selectedArea;
      const matchesQuery =
        !q ||
        f.name.toLowerCase().includes(q) ||
        f.area.toLowerCase().includes(q) ||
        f.address.toLowerCase().includes(q);
      return matchesArea && matchesQuery;
    });
  }, [facilities, searchQuery, selectedArea]);

  const activeBooking: Booking | undefined = useMemo(() => {
    if (activeBookingId) return bookings.find((b) => b.id === activeBookingId);
    return bookings.find((b) => b.status === 'active');
  }, [bookings, activeBookingId]);

  const handleSelectFacility = (fac: ParkingFacility) => {
    setSelectedFacility(fac);
    setStep('configure');
  };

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
      {/* Top Bar: Title + My Bookings + Wallet */}
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-semibold tracking-tight text-amber-50 sm:text-3xl">
            Find Parking Near You
          </h1>
          <p className="mt-0.5 text-xs text-amber-200/65 sm:text-sm">
            Fast • Safe • Affordable across Bengaluru
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStep(step === 'bookings' ? 'list' : 'bookings')}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition ${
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
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-stone-950/80 px-3.5 py-2 text-xs font-semibold text-amber-50 backdrop-blur-md transition hover:border-amber-500/40"
          >
            <Wallet className="h-4 w-4 text-amber-400" />
            <span>₹450</span>
            <span className="rounded-md bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-stone-950">
              + Add
            </span>
          </button>
        </div>
      </div>

      {/* STEP 1: Search & Parking List */}
      {step === 'list' && (
        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-stone-950/80 p-3 backdrop-blur-md sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search destination (e.g. Indiranagar, MG Road)..."
                className="w-full bg-transparent py-2 pl-9 pr-3 text-sm text-amber-50 placeholder:text-amber-200/40 focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by Bengaluru Area"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="rounded-xl border border-white/10 bg-stone-900/80 px-3 py-2 text-xs font-medium text-amber-100 focus:outline-none"
            >
              {BENGALURU_AREAS.map((area) => (
                <option key={area} value={area} className="bg-stone-900">
                  {area}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFacilities.map((fac) => {
              const carSlot = fac.slots.Car;
              const available = fac.isOpen && carSlot.available > 0;
              return (
                <div
                  key={fac.id}
                  onClick={() => available && handleSelectFacility(fac)}
                  className={`flex flex-col justify-between rounded-2xl border border-white/10 bg-stone-950/80 p-5 backdrop-blur-md transition ${
                    available
                      ? 'cursor-pointer hover:border-amber-500/40'
                      : 'opacity-60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400">
                        {fac.area}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-amber-200/80">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        {fac.rating}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-base font-bold text-amber-50">
                      {fac.name}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-amber-200/60">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400/80" />
                      <span className="truncate">{fac.address}</span>
                    </p>
                    <p className="mt-2 text-[11px] text-amber-200/55">
                      Facilities: {fac.amenities.slice(0, 3).join(' • ')}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <div>
                      <span className="text-base font-bold text-amber-400">
                        ₹{carSlot.ratePerHr}/hr
                      </span>
                      <span className="ml-2 text-xs text-amber-200/55">
                        • {fac.distanceKm} km
                      </span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        available
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {available ? `${carSlot.available} open` : 'Full'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 2: Select Vehicle & Duration */}
      {step === 'configure' && selectedFacility && (
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-stone-950/85 p-6 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setStep('list')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Parking List
          </button>

          <h2 className="text-lg font-bold text-amber-50">
            {selectedFacility.name}
          </h2>
          <p className="text-xs text-amber-200/60">{selectedFacility.address}</p>

          <div className="mt-5 space-y-5">
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                1. Select Vehicle
              </label>
              <div className="mt-2 grid grid-cols-3 gap-2.5">
                {([
                  { type: '2W', icon: Bike },
                  { type: 'Car', icon: Car },
                  { type: 'SUV', icon: Truck },
                ] as const).map(({ type, icon: Icon }) => {
                  const info = selectedFacility.slots[type];
                  const active = vehicleType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setVehicleType(type)}
                      className={`flex flex-col items-center gap-1 rounded-xl border p-3 transition ${
                        active
                          ? 'border-amber-400 bg-amber-500/20 text-amber-50'
                          : 'border-white/10 bg-stone-900/70 text-amber-200/70'
                      }`}
                    >
                      <Icon className="h-5 w-5 text-amber-400" />
                      <span className="text-xs font-bold">{type}</span>
                      <span className="text-[11px] text-amber-300">
                        ₹{info.ratePerHr}/hr
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                2. Select Duration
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
                    {hrs} Hr{hrs > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-amber-300/80">
                3. Vehicle Number
              </label>
              <input
                type="text"
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/10 bg-stone-900 px-3 py-2.5 text-sm uppercase text-amber-50 focus:border-amber-400 focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={() => setStep('payment')}
              className="w-full rounded-xl bg-amber-500 py-3 text-sm font-bold text-stone-950 hover:bg-amber-400"
            >
              Proceed to Booking Summary · ₹
              {selectedFacility.slots[vehicleType].ratePerHr * durationHrs}
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Booking Summary & UPI Payment */}
      {step === 'payment' && selectedFacility && (
        <div className="mx-auto max-w-xl rounded-2xl border border-white/10 bg-stone-950/85 p-6 backdrop-blur-md">
          <button
            type="button"
            onClick={() => setStep('configure')}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200"
          >
            <ArrowLeft className="h-4 w-4" />
            Edit Vehicle / Duration
          </button>

          <h2 className="text-lg font-bold text-amber-50">Booking Summary</h2>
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

      {/* STEP 4: Booking Confirmed & Active Booking */}
      {step === 'active' && activeBooking && (
        <div className="mx-auto max-w-md rounded-2xl border border-emerald-500/30 bg-stone-950/85 p-6 text-center backdrop-blur-md">
          <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
          <h2 className="mt-3 text-xl font-bold text-amber-50">
            Booking Confirmed!
          </h2>
          <p className="mt-1 text-xs text-amber-200/70">
            Booking ID: <strong className="text-amber-300">{activeBooking.id}</strong>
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
                setStep('list');
              }}
              className="rounded-xl border border-white/15 bg-stone-900 py-2.5 text-xs font-bold text-amber-100 hover:bg-stone-800"
            >
              End Booking
            </button>
            <button
              type="button"
              onClick={() => setStep('list')}
              className="rounded-xl bg-amber-500 py-2.5 text-xs font-bold text-stone-950 hover:bg-amber-400"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* My Bookings View */}
      {step === 'bookings' && (
        <div className="space-y-3 rounded-2xl border border-white/10 bg-stone-950/85 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-amber-200">
              My Bookings
            </h2>
            <button
              type="button"
              onClick={() => setStep('list')}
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
