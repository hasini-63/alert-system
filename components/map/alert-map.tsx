"use client"

import { useRef } from "react"
import type { Alert } from "@/lib/alert-context"
import { MapPin } from "lucide-react"

interface AlertMapProps {
  alerts: Alert[]
  center?: { lat: number; lng: number }
  onAlertClick?: (alertId: string) => void
}

export function AlertMap({ alerts, center, onAlertClick }: AlertMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)

  // Simulated map visualization
  return (
    <div
      ref={mapRef}
      className="relative w-full h-full bg-gradient-to-br from-blue-100 to-blue-50 rounded-lg overflow-hidden border border-gray-200"
    >
      {/* Map Grid Pattern */}
      <div
        className="absolute inset-0 opacity-20"
        style={{
          backgroundImage: `
          linear-gradient(to right, #cbd5e1 1px, transparent 1px),
          linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)
        `,
          backgroundSize: "40px 40px",
        }}
      ></div>

      {/* Center marker (volunteer location) */}
      {center && (
        <div
          className="absolute w-4 h-4 bg-orange-500 rounded-full border-2 border-white shadow-lg"
          style={{
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <div className="absolute inset-0 bg-orange-500 rounded-full animate-ping opacity-75"></div>
        </div>
      )}

      {/* Alert markers */}
      {alerts.map((alert, index) => {
        // Simulate positions around center
        const angle = (index * 360) / Math.max(alerts.length, 1)
        const distance = 30 + Math.random() * 40
        const x = 50 + distance * Math.cos((angle * Math.PI) / 180)
        const y = 50 + distance * Math.sin((angle * Math.PI) / 180)

        return (
          <button
            key={alert.id}
            onClick={() => onAlertClick?.(alert.id)}
            className="absolute group cursor-pointer"
            style={{
              left: `${x}%`,
              top: `${y}%`,
              transform: "translate(-50%, -50%)",
            }}
          >
            <div className="relative">
              <div className="w-8 h-8 bg-rose-600 rounded-full border-2 border-white shadow-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <div className="absolute inset-0 bg-rose-600 rounded-full animate-ping opacity-50"></div>

              {/* Tooltip */}
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {alert.userName}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
              </div>
            </div>
          </button>
        )
      })}

      {/* Legend */}
      <div className="absolute bottom-4 left-4 bg-white rounded-lg shadow-lg p-3 text-xs space-y-2">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-rose-600 rounded-full"></div>
          <span>Active Alert</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
          <span>Your Location</span>
        </div>
      </div>
    </div>
  )
}
