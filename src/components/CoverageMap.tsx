"use client";

import * as React from "react";
import type { CoverageSettlement } from "@/lib/coverage-locations";

import "leaflet/dist/leaflet.css";

type Row = CoverageSettlement & { transformersEstimated: number };

type Props = {
  settlements: Row[];
  userLat: number | null;
  userLng: number | null;
  highlightId: string | null;
};

export default function CoverageMap({ settlements, userLat, userLng, highlightId }: Props) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const mapRef = React.useRef<import("leaflet").Map | null>(null);
  const markersLayerRef = React.useRef<import("leaflet").LayerGroup | null>(null);
  const [mapReady, setMapReady] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    let onResize: (() => void) | null = null;

    import("leaflet").then((L) => {
      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, { zoomControl: true, scrollWheelZoom: true }).setView(
        [22.5, 79],
        5,
      );
      mapRef.current = map;

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);

      onResize = () => map.invalidateSize();
      window.addEventListener("resize", onResize);

      // Next tick so layout is settled
      window.requestAnimationFrame(() => {
        map.invalidateSize();
        if (!cancelled) setMapReady(true);
      });
    });

    return () => {
      cancelled = true;
      if (onResize) window.removeEventListener("resize", onResize);
      setMapReady(false);
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersLayerRef.current = null;
      }
    };
  }, []);

  React.useEffect(() => {
    if (!mapReady) return;
    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (!map || !layer) return;

    import("leaflet").then((L) => {
      layer.clearLayers();

      settlements.forEach((s) => {
        const isHi = highlightId === s.id;
        const color = s.kind === "city" ? "#3b82f6" : "#22c55e";
        const circle = L.circleMarker([s.lat, s.lng], {
          radius: isHi ? 9 : 6,
          color: isHi ? "#fbbf24" : color,
          weight: isHi ? 3 : 2,
          fillColor: color,
          fillOpacity: 0.85,
        });
        circle.bindPopup(
          `<div style="font-size:12px;line-height:1.35">
            <strong>${s.name}</strong> (${s.kind})<br/>
            ${s.state}<br/>
            Est. transformers: <strong>${s.transformersEstimated}</strong>
          </div>`,
        );
        layer.addLayer(circle);
      });

      if (userLat != null && userLng != null) {
        const you = L.circleMarker([userLat, userLng], {
          radius: 10,
          color: "#ef4444",
          weight: 3,
          fillColor: "#ef4444",
          fillOpacity: 0.35,
        });
        you.bindPopup("<strong>Your position</strong> (live)");
        layer.addLayer(you);
      }

      const bounds: [number, number][] = settlements.map((s) => [s.lat, s.lng]);
      if (userLat != null && userLng != null) bounds.push([userLat, userLng]);
      if (bounds.length > 0) {
        map.fitBounds(bounds as unknown as [[number, number], [number, number]], {
          padding: [28, 28],
          maxZoom: highlightId ? 12 : 6,
        });
      } else if (userLat != null && userLng != null) {
        map.setView([userLat, userLng], 10);
      } else {
        map.setView([22.5, 79], 5);
      }

      map.invalidateSize();
    });
  }, [mapReady, settlements, userLat, userLng, highlightId]);

  return (
    <div
      ref={containerRef}
      className="h-[420px] w-full min-h-[320px] rounded-lg border border-border overflow-hidden bg-muted/20 z-0"
    />
  );
}
