import React from 'react';
import { Building2, Car, ShieldCheck, MapPin, ChevronDown } from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';
import type { ViewRole } from '../../types/parking';

const ROLE_TABS: { id: ViewRole; label: string; icon: React.ReactNode }[] = [
  { id: 'customer', label: 'Customer', icon: <Car className="h-4 w-4" /> },
  { id: 'vendor', label: 'Vendor', icon: <Building2 className="h-4 w-4" /> },
  { id: 'admin', label: 'Admin', icon: <ShieldCheck className="h-4 w-4" /> },
];

export const TopShellBar: React.FC = () => {
  const { role, setRole, vendors, activeVendorId, setActiveVendorId } =
    useAppState();

  return (
    <header className="sticky top-0 z-40 border-b border-amber-500/20 bg-stone-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-stone-950 shadow-lg shadow-amber-500/20">
            <MapPin className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-bold tracking-tight text-amber-50">
                NammaPark
              </span>
              <span className="hidden rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-300 sm:inline-block">
                Bengaluru Prototype
              </span>
            </div>
            <p className="text-[11px] text-amber-200/60">
              Find • Book • Park
            </p>
          </div>
        </div>

        {/* Role Switcher */}
        <nav
          aria-label="Dashboard View Switcher"
          className="flex items-center rounded-xl border border-amber-500/20 bg-stone-900/90 p-1"
        >
          {ROLE_TABS.map((tab) => {
            const active = role === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setRole(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all sm:text-sm ${
                  active
                    ? 'bg-amber-500 text-stone-950 shadow-sm'
                    : 'text-amber-100/70 hover:text-amber-50'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Vendor Isolation Switcher (visible in Vendor View) */}
        {role === 'vendor' && (
          <div className="flex w-full items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-950/30 px-3 py-1.5 sm:w-auto">
            <span className="text-[11px] font-medium text-amber-300/80">
              Vendor Scope:
            </span>
            <div className="relative">
              <select
                aria-label="Select Vendor Account"
                value={activeVendorId}
                onChange={(e) => setActiveVendorId(e.target.value)}
                className="appearance-none bg-transparent pr-6 text-xs font-semibold text-amber-50 focus:outline-none sm:text-sm"
              >
                {vendors.map((v) => (
                  <option
                    key={v.id}
                    value={v.id}
                    className="bg-stone-900 text-amber-50"
                  >
                    {v.businessName}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-0 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-400" />
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
