import React from 'react';
import type { ParkingFacility, VehicleType } from '../../types/parking';

interface BengaluruMapPanelProps {
  facilities: ParkingFacility[];
  selectedFacilityId: string | null;
  vehicleType: VehicleType;
  onSelectFacility: (facility: ParkingFacility) => void;
}

const NEIGHBORHOOD_LABELS = [
  { name: 'MG Road', x: 460, y: 240 },
  { name: 'Indiranagar', x: 690, y: 215 },
  { name: 'Whitefield', x: 855, y: 185 },
  { name: 'Koramangala', x: 585, y: 415 },
  { name: 'HSR Layout', x: 675, y: 495 },
  { name: 'Jayanagar', x: 375, y: 435 },
];

export const BengaluruMapPanel: React.FC<BengaluruMapPanelProps> = ({
  facilities,
  selectedFacilityId,
  vehicleType,
  onSelectFacility,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-amber-500/20 bg-stone-950/75 backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-amber-500/15 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-amber-400" />
          <span className="text-xs font-semibold uppercase tracking-wider text-amber-200/90">
            Bengaluru Live Parking Map
          </span>
        </div>
        <span className="text-[11px] text-amber-200/60">
          Tap a pin to inspect & book
        </span>
      </div>

      <div className="relative aspect-[16/11] w-full sm:aspect-[16/10]">
        <svg
          viewBox="0 0 1000 640"
          className="h-full w-full select-none"
          role="img"
          aria-label="Interactive map of Bengaluru parking facilities"
        >
          <defs>
            <radialGradient id="blrGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#0c0a09" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect width="1000" height="640" fill="#0d0b09" />
          <rect width="1000" height="640" fill="url(#blrGlow)" />

          {/* Subtle grid */}
          <g stroke="#f59e0b" strokeOpacity="0.06" strokeWidth="1">
            {[160, 320, 480, 640, 800].map((x) => (
              <line key={`vx-${x}`} x1={x} y1={0} x2={x} y2={640} />
            ))}
            {[128, 256, 384, 512].map((y) => (
              <line key={`hy-${y}`} x1={0} y1={y} x2={1000} y2={y} />
            ))}
          </g>

          {/* Outer Ring Road & Major Arterials */}
          <ellipse
            cx="540"
            cy="355"
            rx="340"
            ry="225"
            fill="none"
            stroke="#f59e0b"
            strokeOpacity="0.2"
            strokeWidth="3"
            strokeDasharray="8 6"
          />
          <path
            d="M 180 280 Q 465 275 720 245 T 920 220"
            fill="none"
            stroke="#fbbf24"
            strokeOpacity="0.22"
            strokeWidth="2.5"
          />
          <path
            d="M 465 120 L 465 320 Q 465 410 590 455 L 720 560"
            fill="none"
            stroke="#fbbf24"
            strokeOpacity="0.18"
            strokeWidth="2"
          />
          <path
            d="M 280 470 L 670 530"
            fill="none"
            stroke="#fbbf24"
            strokeOpacity="0.15"
            strokeWidth="2"
          />

          {/* Lakes (Ulsoor & Bellandur) */}
          <ellipse
            cx="565"
            cy="245"
            rx="28"
            ry="15"
            fill="#0284c7"
            fillOpacity="0.22"
            stroke="#38bdf8"
            strokeOpacity="0.3"
          />
          <ellipse
            cx="765"
            cy="410"
            rx="44"
            ry="22"
            fill="#0284c7"
            fillOpacity="0.18"
            stroke="#38bdf8"
            strokeOpacity="0.25"
          />

          {/* Neighborhood labels */}
          {NEIGHBORHOOD_LABELS.map((n) => (
            <text
              key={n.name}
              x={n.x}
              y={n.y}
              textAnchor="middle"
              fill="#fde68a"
              fillOpacity="0.45"
              fontSize="13"
              fontWeight="600"
              letterSpacing="0.06em"
            >
              {n.name.toUpperCase()}
            </text>
          ))}

          {/* Facility Pins */}
          {facilities.map((fac) => {
            const slot = fac.slots[vehicleType];
            const isSelected = fac.id === selectedFacilityId;
            const hasSlots = fac.isOpen && slot.available > 0;

            return (
              <g
                key={fac.id}
                transform={`translate(${fac.mapX}, ${fac.mapY})`}
                onClick={() => onSelectFacility(fac)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle
                    r="28"
                    fill="#f59e0b"
                    fillOpacity="0.22"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                  />
                )}
                <rect
                  x="-36"
                  y="-16"
                  width="72"
                  height="28"
                  rx="14"
                  fill={isSelected ? '#f59e0b' : hasSlots ? '#1c1917' : '#292524'}
                  stroke={isSelected ? '#fffbeb' : hasSlots ? '#f59e0b' : '#78716c'}
                  strokeWidth={isSelected ? '2' : '1.5'}
                />
                <text
                  x="0"
                  y="2"
                  textAnchor="middle"
                  fill={isSelected ? '#0c0a09' : hasSlots ? '#fef3c7' : '#a8a29e'}
                  fontSize="12"
                  fontWeight="700"
                >
                  ₹{slot.ratePerHr} · {slot.available}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
