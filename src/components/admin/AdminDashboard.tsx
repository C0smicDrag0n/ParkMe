import React from 'react';
import { Building2, IndianRupee, MapPin, Ticket } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

export const AdminDashboard: React.FC = () => {
  const { vendors, facilities, bookings } = useAppState();

  const totalRevenue = vendors.reduce((sum, v) => sum + v.monthlyEarnings, 0);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-amber-500/20 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <h1 className="text-lg font-bold text-amber-50">
          NammaPark Admin Overview
        </h1>
        <p className="text-xs text-amber-200/60">
          Basic platform-wide summary across all Bengaluru vendors
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="flex items-center gap-1.5 text-xs text-amber-200/60">
            <Ticket className="h-4 w-4 text-amber-400" />
            Total Bookings
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-50">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="flex items-center gap-1.5 text-xs text-amber-200/60">
            <IndianRupee className="h-4 w-4 text-emerald-400" />
            Platform Revenue
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-400">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-stone-950/75 p-4 backdrop-blur-md">
          <p className="flex items-center gap-1.5 text-xs text-amber-200/60">
            <Building2 className="h-4 w-4 text-amber-400" />
            Active Vendors / Lots
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-50">
            {vendors.length} / {facilities.length}
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-amber-500/20 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-amber-200/90">
          Vendor Directory
        </h2>
        <div className="space-y-2.5">
          {vendors.map((v) => {
            const count = facilities.filter((f) => f.vendorId === v.id).length;
            return (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/15 bg-stone-900/75 p-3"
              >
                <div>
                  <p className="text-sm font-bold text-amber-50">
                    {v.businessName}
                  </p>
                  <p className="flex items-center gap-1 text-xs text-amber-200/60">
                    <MapPin className="h-3 w-3 text-amber-400" />
                    {v.ownerName} • {count} parking lots
                  </p>
                </div>
                <p className="text-sm font-bold text-emerald-400">
                  ₹{v.monthlyEarnings.toLocaleString('en-IN')}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
