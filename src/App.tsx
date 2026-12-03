import React, { useState } from 'react';
import { ArrowRight, CarFront } from 'lucide-react';
import ColorBends from './components/ColorBends';
import { BottomNavBar } from './components/ui/bottom-nav-bar';
import { CustomerDashboard } from './components/customer/CustomerDashboard';
import { VendorDashboard } from './components/vendor/VendorDashboard';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { AppStateProvider, useAppState } from './context/AppStateContext';

const DashboardShell: React.FC = () => {
  const { role, setRole } = useAppState();
  const [started, setStarted] = useState(false);

  return (
    <div className="relative min-h-screen bg-[#090807] text-amber-50">
      {/* ColorBends WebGL Background */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <ColorBends
          colors={['#ff5c7a', '#8a5cff', '#00ffd1']}
          rotation={90}
          speed={0.2}
          scale={1}
          frequency={1}
          warpStrength={1}
          mouseInfluence={1}
          noise={0.2}
          parallax={0.5}
          iterations={1}
          intensity={0.85}
          bandWidth={6}
          transparent
        />
        {/* Matte dark dimming filter */}
        <div className="absolute inset-0 bg-stone-950/55" />
      </div>

      {/* Foreground App */}
      {!started ? (
        <div className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
          <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/30 bg-stone-950/75 text-amber-400 shadow-sm backdrop-blur-md">
            <CarFront className="h-7 w-7" />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-amber-50 sm:text-6xl">
            NammaPark
          </h1>
          <p className="mt-3 max-w-md text-sm text-amber-100/75 sm:text-base">
            Find, book, and manage real-time parking across Bengaluru.
          </p>
          <button
            type="button"
            onClick={() => {
              setRole('customer');
              setStarted(true);
            }}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-amber-500 px-7 py-3 text-sm font-bold text-stone-950 shadow-xl shadow-amber-500/25 transition hover:scale-[1.03] hover:bg-amber-400 active:scale-95"
          >
            <span>Let&apos;s Get Started</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <div className="relative z-10 flex min-h-screen flex-col">
          <BottomNavBar stickyBottom />
          <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-24 pb-10 sm:px-6">
            {role === 'customer' && <CustomerDashboard />}
            {role === 'vendor' && <VendorDashboard />}
            {role === 'admin' && <AdminDashboard />}
          </main>
        </div>
      )}
    </div>
  );
};

export function App() {
  return (
    <AppStateProvider>
      <DashboardShell />
    </AppStateProvider>
  );
}

export default App;
