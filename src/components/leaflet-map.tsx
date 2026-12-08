"use client";

import "leaflet/dist/leaflet.css";

import L from "leaflet";
import { MapContainer, Marker, TileLayer, useMap } from "react-leaflet";
import { useEffect } from "react";

const pickupPosition: [number, number] = [9.0579, 7.4951];

const pickupIcon = L.divIcon({
  className: "godropa-map-marker",
  html: '<div class="godropa-map-marker__outer"><div class="godropa-map-marker__inner"></div></div>',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
});

function MapResize() {
  const map = useMap();

  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => window.clearTimeout(timer);
  }, [map]);

  return null;
}

function MapInteraction({
  onInteractionChange,
}: {
  onInteractionChange?: (interacting: boolean) => void;
}) {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const handleStart = () => onInteractionChange?.(true);
    const handleRelease = () => onInteractionChange?.(false);

    container.addEventListener("pointerdown", handleStart);
    container.addEventListener("mousedown", handleStart);
    container.addEventListener("touchstart", handleStart, { passive: true });
    map.on("zoomstart", handleStart);
    map.on("zoomend", handleRelease);
    document.addEventListener("pointerup", handleRelease);
    document.addEventListener("pointercancel", handleRelease);
    document.addEventListener("mouseup", handleRelease);
    document.addEventListener("touchend", handleRelease);
    document.addEventListener("touchcancel", handleRelease);

    return () => {
      container.removeEventListener("pointerdown", handleStart);
      container.removeEventListener("mousedown", handleStart);
      container.removeEventListener("touchstart", handleStart);
      map.off("zoomstart", handleStart);
      map.off("zoomend", handleRelease);
      document.removeEventListener("pointerup", handleRelease);
      document.removeEventListener("pointercancel", handleRelease);
      document.removeEventListener("mouseup", handleRelease);
      document.removeEventListener("touchend", handleRelease);
      document.removeEventListener("touchcancel", handleRelease);
    };
  }, [map, onInteractionChange]);

  return null;
}

export function LeafletMap({
  compact = false,
  onInteractionChange,
}: {
  compact?: boolean;
  onInteractionChange?: (interacting: boolean) => void;
}) {
  return (
    <MapContainer
      center={pickupPosition}
      zoom={compact ? 14 : 15}
      scrollWheelZoom
      zoomControl={false}
      attributionControl={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <Marker position={pickupPosition} icon={pickupIcon} />
      <MapResize />
      {onInteractionChange && (
        <MapInteraction onInteractionChange={onInteractionChange} />
      )}
    </MapContainer>
  );
}
