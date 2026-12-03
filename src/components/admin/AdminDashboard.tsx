import React, { useMemo, useState } from 'react';
import {
  Building2,
  IndianRupee,
  KeyRound,
  MapPin,
  Search,
  Ticket,
  User,
} from 'lucide-react';
import { useAppState } from '../../context/AppStateContext';

type CredentialRoleFilter = 'all' | 'vendor' | 'customer';

interface DummyCredential {
  id: string;
  name: string;
  role: 'vendor' | 'customer';
  email: string;
  phone: string;
  status: 'Verified' | 'Active';
}

const DUMMY_CUSTOMER_CREDENTIALS: DummyCredential[] = [
  {
    id: 'CUS-101',
    name: 'Arjun Menon',
    role: 'customer',
    email: 'arjun.menon@example.in',
    phone: '+91 98451 22310',
    status: 'Active',
  },
  {
    id: 'CUS-102',
    name: 'Divya Krishnan',
    role: 'customer',
    email: 'divya.k@example.in',
    phone: '+91 97400 88912',
    status: 'Active',
  },
  {
    id: 'CUS-103',
    name: 'Karthik Rao',
    role: 'customer',
    email: 'karthik.rao@example.in',
    phone: '+91 99801 44556',
    status: 'Active',
  },
];

export const AdminDashboard: React.FC = () => {
  const { vendors, facilities, bookings } = useAppState();
  const [roleFilter, setRoleFilter] = useState<CredentialRoleFilter>('all');
  const [credSearch, setCredSearch] = useState('');

  const totalRevenue = vendors.reduce((sum, v) => sum + v.monthlyEarnings, 0);

  const allCredentials = useMemo<DummyCredential[]>(() => {
    const vendorCreds: DummyCredential[] = vendors.map((v) => ({
      id: v.id.toUpperCase(),
      name: `${v.ownerName} (${v.businessName})`,
      role: 'vendor',
      email: `${v.ownerName.toLowerCase().replace(/\s+/g, '.')}@nammapark.in`,
      phone: v.phone,
      status: v.verified ? 'Verified' : 'Active',
    }));
    return [...vendorCreds, ...DUMMY_CUSTOMER_CREDENTIALS];
  }, [vendors]);

  const filteredCredentials = useMemo(() => {
    const q = credSearch.trim().toLowerCase();
    return allCredentials.filter((c) => {
      const matchesRole = roleFilter === 'all' || c.role === roleFilter;
      const matchesQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q);
      return matchesRole && matchesQuery;
    });
  }, [allCredentials, roleFilter, credSearch]);

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-white/10 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <h1 className="text-lg font-bold text-amber-50">
          NammaPark Admin Overview
        </h1>
        <p className="text-xs text-amber-200/60">
          Platform-wide summary &amp; vendor/customer credentials
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-stone-950/80 p-4 backdrop-blur-md">
          <p className="flex items-center gap-1.5 text-xs text-amber-200/60">
            <Ticket className="h-4 w-4 text-amber-400" />
            Total Bookings
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-50">
            {bookings.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-stone-950/80 p-4 backdrop-blur-md">
          <p className="flex items-center gap-1.5 text-xs text-amber-200/60">
            <IndianRupee className="h-4 w-4 text-emerald-400" />
            Platform Revenue
          </p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-400">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-stone-950/80 p-4 backdrop-blur-md">
          <p className="flex items-center gap-1.5 text-xs text-amber-200/60">
            <Building2 className="h-4 w-4 text-amber-400" />
            Active Vendors / Lots
          </p>
          <p className="mt-1 text-2xl font-extrabold text-amber-50">
            {vendors.length} / {facilities.length}
          </p>
        </div>
      </section>

      {/* Credentials Directory with Filtering */}
      <section className="rounded-2xl border border-white/10 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-amber-200/90">
            <KeyRound className="h-4 w-4 text-amber-400" />
            Vendor &amp; Customer Credentials
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-xl bg-stone-900/80 p-1">
              {(['all', 'vendor', 'customer'] as CredentialRoleFilter[]).map(
                (r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRoleFilter(r)}
                    className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition ${
                      roleFilter === r
                        ? 'bg-amber-500 text-stone-950'
                        : 'text-amber-200/70 hover:text-amber-50'
                    }`}
                  >
                    {r}
                  </button>
                )
              )}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-amber-400/70" />
              <input
                type="text"
                value={credSearch}
                onChange={(e) => setCredSearch(e.target.value)}
                placeholder="Filter by name, email, ID..."
                className="rounded-xl border border-white/10 bg-stone-900/80 py-1.5 pl-8 pr-3 text-xs text-amber-50 placeholder:text-amber-200/40 focus:border-amber-400 focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          {filteredCredentials.length === 0 ? (
            <p className="py-4 text-center text-xs text-amber-200/60">
              No matching credentials found.
            </p>
          ) : (
            filteredCredentials.map((cred) => (
              <div
                key={cred.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-stone-900/70 p-3"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                    {cred.role === 'vendor' ? (
                      <Building2 className="h-4 w-4" />
                    ) : (
                      <User className="h-4 w-4" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-amber-50">
                        {cred.name}
                      </span>
                      <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-300">
                        {cred.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-amber-200/60">
                      {cred.id} • {cred.email} • {cred.phone}
                    </p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  {cred.status}
                </span>
              </div>
            ))
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-white/10 bg-stone-950/80 p-4 backdrop-blur-md sm:p-5">
        <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-amber-200/90">
          Vendor Directory
        </h2>
        <div className="space-y-2.5">
          {vendors.map((v) => {
            const count = facilities.filter((f) => f.vendorId === v.id).length;
            return (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-stone-900/70 p-3"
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
