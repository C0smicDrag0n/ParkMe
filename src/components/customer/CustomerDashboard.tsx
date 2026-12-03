import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Bike,
  Car,
  MapPin,
  Search,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import { BENGALURU_AREAS } from '../../data/mockBengaluruParking';
import type { ParkingFacility, VehicleType } from '../../types/parking';
import { PerspectiveFlipCard } from '../ui/card-14';
import { BookingPreviewModal } from './BookingPreviewModal';

export const CustomerDashboard: React.FC = () => {
  const { facilities } = useAppState();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedArea, setSelectedArea] = useState<string>('All Areas');
  const [vehicleType, setVehicleType] = useState<VehicleType>('Car');
  const [bookingModalFacility, setBookingModalFacility] =
    useState<ParkingFacility | null>(null);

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

  return (
    <div className="space-y-8">
      {/* Minimalist Header + Search */}
      <section className="space-y-4 text-center sm:text-left">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-amber-50 sm:text-3xl">
            Find parking in Bengaluru
          </h1>
          <p className="mt-1 text-sm text-amber-200/65">
            Real-time availability across Indiranagar, Koramangala, MG Road & more.
          </p>
        </div>

        <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-stone-950/80 p-3 backdrop-blur-md sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-400/80" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area or landmark..."
              className="w-full bg-transparent py-2 pl-9 pr-3 text-sm text-amber-50 placeholder:text-amber-200/45 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-amber-500/15 pt-2 sm:border-t-0 sm:pt-0">
            <div className="flex items-center rounded-xl bg-stone-900/70 p-1">
              {(['2W', 'Car', 'SUV'] as VehicleType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setVehicleType(type)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition ${
                    vehicleType === type
                      ? 'bg-amber-500 text-stone-950'
                      : 'text-amber-200/70 hover:text-amber-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter by Bengaluru Area"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="rounded-xl border border-amber-500/20 bg-stone-900/75 px-3 py-1.5 text-xs font-medium text-amber-100 focus:outline-none"
            >
              {BENGALURU_AREAS.map((area) => (
                <option
                  key={area}
                  value={area}
                  className="bg-stone-900 text-amber-50"
                >
                  {area}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Glassmorphic 3D Perspective Flip Cards */}
      <section>
        {filteredFacilities.length === 0 ? (
          <div className="rounded-2xl border border-amber-500/20 bg-stone-950/45 p-10 text-center text-sm text-amber-200/65 backdrop-blur-xl">
            No parking lots found in {selectedArea}.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredFacilities.map((fac) => {
              const slot = fac.slots[vehicleType];
              const available = fac.isOpen && slot.available > 0;

              const front = (
                <div className="flex size-full flex-col justify-between [transform-style:preserve-3d]">
                  <div className="space-y-2 [transform:translateZ(30px)]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                        {fac.area}
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          available ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {available
                          ? `${slot.available} open`
                          : fac.isOpen
                          ? 'Full'
                          : 'Closed'}
                      </span>
                    </div>

                    <h3 className="pt-1 text-lg font-bold leading-snug text-amber-50">
                      {fac.name}
                    </h3>
                    <p className="flex items-center gap-1.5 text-xs text-amber-200/65">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <span className="truncate">{fac.address}</span>
                    </p>
                  </div>

                  <div className="flex items-end justify-between border-t border-amber-500/15 pt-4 [transform:translateZ(20px)]">
                    <div>
                      <span className="text-2xl font-bold text-amber-400">
                        ₹{slot.ratePerHr}
                      </span>
                      <span className="text-xs text-amber-200/60">/hr</span>
                      <div className="mt-1 flex items-center gap-1 text-[11px] text-amber-200/75">
                        <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                        <span>
                          {fac.rating} ({fac.reviewCount})
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 text-xs font-medium text-amber-200/70 transition-colors group-hover/p-card:text-amber-300">
                      <span>Tap or hover for specs</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </div>
                  </div>
                </div>
              );

              const back = (
                <div className="flex size-full flex-col items-center justify-between [transform-style:preserve-3d]">
                  <div className="grid w-full grid-cols-3 gap-2 [transform:translateZ(35px)]">
                    <div className="flex flex-col items-center gap-1 rounded-xl border border-amber-500/20 bg-stone-900/55 p-2.5">
                      <Bike className="h-4 w-4 text-amber-400" />
                      <span className="text-[11px] font-bold text-amber-50">
                        {fac.slots['2W'].available} 2W
                      </span>
                      <span className="text-[10px] text-amber-200/60">
                        ₹{fac.slots['2W'].ratePerHr}/h
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 rounded-xl border border-amber-500/20 bg-stone-900/55 p-2.5">
                      <Car className="h-4 w-4 text-amber-400" />
                      <span className="text-[11px] font-bold text-amber-50">
                        {fac.slots.Car.available} Car
                      </span>
                      <span className="text-[10px] text-amber-200/60">
                        ₹{fac.slots.Car.ratePerHr}/h
                      </span>
                    </div>
                    <div className="flex flex-col items-center gap-1 rounded-xl border border-amber-500/20 bg-stone-900/55 p-2.5">
                      <Truck className="h-4 w-4 text-amber-400" />
                      <span className="text-[11px] font-bold text-amber-50">
                        {fac.slots.SUV.available} SUV
                      </span>
                      <span className="text-[10px] text-amber-200/60">
                        ₹{fac.slots.SUV.ratePerHr}/h
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 [transform:translateZ(25px)]">
                    <p className="text-xs font-semibold text-amber-200">
                      {fac.amenities.join(' • ')}
                    </p>
                    <p className="text-[11px] text-amber-200/60">
                      {fac.distanceKm} km away • Instant UPI / Gate Pay
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!available}
                    onClick={(e) => {
                      e.stopPropagation();
                      setBookingModalFacility(fac);
                    }}
                    className="flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-amber-500 text-xs font-bold text-stone-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-stone-800 disabled:text-stone-500 [transform:translateZ(40px)]"
                  >
                    <Zap className="h-3.5 w-3.5 fill-current" />
                    {available ? `Book ${vehicleType} Slot` : 'Unavailable'}
                  </button>
                </div>
              );

              return (
                <PerspectiveFlipCard
                  key={fac.id}
                  front={front}
                  back={back}
                />
              );
            })}
          </div>
        )}
      </section>

      <BookingPreviewModal
        facility={bookingModalFacility}
        initialVehicleType={vehicleType}
        onClose={() => setBookingModalFacility(null)}
      />
    </div>
  );
};
