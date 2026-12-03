import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_FACILITIES,
  INITIAL_VENDORS,
} from '../data/mockBengaluruParking';
import type {
  Booking,
  BookingStatus,
  ParkingFacility,
  VehicleType,
  Vendor,
  ViewRole,
} from '../types/parking';

interface CreateBookingInput {
  facilityId: string;
  vehicleType: VehicleType;
  durationHrs: number;
  vehicleNumber: string;
  customerName: string;
}

interface AppStateContextValue {
  role: ViewRole;
  setRole: (role: ViewRole) => void;
  activeVendorId: string;
  setActiveVendorId: (vendorId: string) => void;
  vendors: Vendor[];
  activeVendor: Vendor;
  facilities: ParkingFacility[];
  vendorFacilities: ParkingFacility[];
  bookings: Booking[];
  vendorBookings: Booking[];
  createBooking: (input: CreateBookingInput) => Booking | null;
  updateBookingStatus: (bookingId: string, status: BookingStatus) => void;
  adjustSlotAvailability: (
    facilityId: string,
    vehicleType: VehicleType,
    delta: number
  ) => void;
  updateHourlyRate: (
    facilityId: string,
    vehicleType: VehicleType,
    newRate: number
  ) => void;
  toggleFacilityOpen: (facilityId: string) => void;
}

const AppStateContext = createContext<AppStateContextValue | null>(null);

export const AppStateProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [role, setRole] = useState<ViewRole>('customer');
  const [activeVendorId, setActiveVendorId] = useState<string>(
    INITIAL_VENDORS[0].id
  );
  const [vendors, setVendors] = useState<Vendor[]>(INITIAL_VENDORS);
  const [facilities, setFacilities] =
    useState<ParkingFacility[]>(INITIAL_FACILITIES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);

  const activeVendor = useMemo(
    () => vendors.find((v) => v.id === activeVendorId) || vendors[0],
    [vendors, activeVendorId]
  );

  // Strict vendor isolation: only facilities & bookings belonging to activeVendorId
  const vendorFacilities = useMemo(
    () => facilities.filter((f) => f.vendorId === activeVendorId),
    [facilities, activeVendorId]
  );

  const vendorBookings = useMemo(
    () => bookings.filter((b) => b.vendorId === activeVendorId),
    [bookings, activeVendorId]
  );

  const createBooking = (input: CreateBookingInput): Booking | null => {
    const target = facilities.find((f) => f.id === input.facilityId);
    if (!target) return null;

    const slotInfo = target.slots[input.vehicleType];
    if (slotInfo.available <= 0) return null;

    const totalAmount = slotInfo.ratePerHr * input.durationHrs;
    const newBooking: Booking = {
      id: `NP-${Math.floor(1050 + Math.random() * 8900)}`,
      facilityId: target.id,
      facilityName: target.name,
      vendorId: target.vendorId,
      customerName: input.customerName.trim() || 'Guest Driver',
      customerPhone: '+91 98450 00000',
      vehicleNumber: input.vehicleNumber.trim().toUpperCase() || 'KA-01-XX-1234',
      vehicleType: input.vehicleType,
      startTime: 'Now (Instant)',
      durationHrs: input.durationHrs,
      totalAmount,
      status: 'active',
      createdAt: 'Just now',
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Decrement available slot in real time
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== target.id) return f;
        return {
          ...f,
          slots: {
            ...f.slots,
            [input.vehicleType]: {
              ...f.slots[input.vehicleType],
              available: Math.max(0, f.slots[input.vehicleType].available - 1),
            },
          },
        };
      })
    );

    // Credit vendor earnings
    setVendors((prev) =>
      prev.map((v) =>
        v.id === target.vendorId
          ? { ...v, monthlyEarnings: v.monthlyEarnings + totalAmount }
          : v
      )
    );

    return newBooking;
  };

  const updateBookingStatus = (bookingId: string, status: BookingStatus) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
  };

  const adjustSlotAvailability = (
    facilityId: string,
    vehicleType: VehicleType,
    delta: number
  ) => {
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== facilityId) return f;
        const current = f.slots[vehicleType];
        const nextAvail = Math.min(
          current.total,
          Math.max(0, current.available + delta)
        );
        return {
          ...f,
          slots: {
            ...f.slots,
            [vehicleType]: {
              ...current,
              available: nextAvail,
            },
          },
        };
      })
    );
  };

  const updateHourlyRate = (
    facilityId: string,
    vehicleType: VehicleType,
    newRate: number
  ) => {
    const safeRate = Math.max(5, Math.min(500, newRate));
    setFacilities((prev) =>
      prev.map((f) => {
        if (f.id !== facilityId) return f;
        return {
          ...f,
          slots: {
            ...f.slots,
            [vehicleType]: {
              ...f.slots[vehicleType],
              ratePerHr: safeRate,
            },
          },
        };
      })
    );
  };

  const toggleFacilityOpen = (facilityId: string) => {
    setFacilities((prev) =>
      prev.map((f) => (f.id === facilityId ? { ...f, isOpen: !f.isOpen } : f))
    );
  };

  return (
    <AppStateContext.Provider
      value={{
        role,
        setRole,
        activeVendorId,
        setActiveVendorId,
        vendors,
        activeVendor,
        facilities,
        vendorFacilities,
        bookings,
        vendorBookings,
        createBooking,
        updateBookingStatus,
        adjustSlotAvailability,
        updateHourlyRate,
        toggleFacilityOpen,
      }}
    >
      {children}
    </AppStateContext.Provider>
  );
};

export const useAppState = (): AppStateContextValue => {
  const ctx = useContext(AppStateContext);
  if (!ctx) {
    throw new Error('useAppState must be used within AppStateProvider');
  }
  return ctx;
};
