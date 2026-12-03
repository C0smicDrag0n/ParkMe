export type VehicleType = '2W' | 'Car' | 'SUV';

export type ViewRole = 'customer' | 'vendor' | 'admin';

export type BookingStatus = 'pending' | 'active' | 'completed' | 'rejected';

export interface Vendor {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  verified: boolean;
  monthlyEarnings: number;
}

export interface SlotInventory {
  '2W': { total: number; available: number; ratePerHr: number };
  Car: { total: number; available: number; ratePerHr: number };
  SUV: { total: number; available: number; ratePerHr: number };
}

export interface ParkingFacility {
  id: string;
  vendorId: string;
  name: string;
  area: string; // e.g., Indiranagar, Koramangala, MG Road
  address: string;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  isOpen: boolean;
  amenities: string[];
  // Coordinates on our 1000x640 Bengaluru SVG map
  mapX: number;
  mapY: number;
  slots: SlotInventory;
}

export interface Booking {
  id: string;
  facilityId: string;
  facilityName: string;
  vendorId: string;
  customerName: string;
  customerPhone: string;
  vehicleNumber: string;
  vehicleType: VehicleType;
  startTime: string;
  durationHrs: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
}
