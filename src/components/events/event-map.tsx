import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import { ExploreTNEvent } from '@/types/events';

// Event fields are typed in by hosts; escape them before they go into the
// popup's HTML string.
const esc = (value: unknown) =>
  String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');


interface EventMapProps {
  events: ExploreTNEvent[];
  selectedDistrict?: string;
}

export const EventMap: React.FC<EventMapProps> = ({ events, selectedDistrict }) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [10.8505, 78.6856], // Center of Tamil Nadu
        zoom: 7,
        zoomControl: true,
      });

      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
        subdomains: 'abcd',
        maxZoom: 19,
      }).addTo(map);

      markersRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const markersGroup = markersRef.current;
    if (markersGroup) {
      markersGroup.clearLayers();

      events.forEach((ev) => {
        const lat = ev.latitude || (ev as any).location?.lat;
        const lng = ev.longitude || (ev as any).location?.lng;
        if (!lat || !lng) return;

        const iconHtml = `
          <div style="background-color: #10b981; color: black; border-radius: 9999px; width: 28px; height: 28px; display: flex; align-items: center; justify-content: center; font-weight: bold; border: 2px solid white; box-shadow: 0 4px 6px rgba(0,0,0,0.3); font-size: 14px;">
            📍
          </div>
        `;

        const customIcon = L.divIcon({
          html: iconHtml,
          className: 'custom-event-pin',
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });

        const popupContent = `
          <div style="font-family: system-ui; width: 200px; padding: 4px;">
            <img src="${esc(ev.coverImage)}" style="width: 100%; height: 90px; object-fit: cover; border-radius: 8px; margin-bottom: 6px;" />
            <div style="font-size: 10px; font-weight: bold; color: #10b981; text-transform: uppercase;">${esc(ev.category)}</div>
            <div style="font-size: 12px; font-weight: bold; color: #111827; margin: 2px 0;">${esc(ev.title)}</div>
            <div style="font-size: 10px; color: #6b7280;">📅 ${esc(ev.startDate)}</div>
            <div style="font-size: 10px; color: #6b7280;">📍 ${esc(ev.district || (ev as any).location?.district || '')}</div>
            <a href="/events/${esc(ev.slug)}" style="display: block; margin-top: 6px; padding: 4px 8px; background: #10b981; color: black; text-align: center; border-radius: 6px; font-size: 10px; font-weight: bold; text-decoration: none;">View Experience</a>
          </div>
        `;

        L.marker([lat, lng], { icon: customIcon })
          .bindPopup(popupContent)
          .addTo(markersGroup);
      });
    }
  }, [events]);

  return (
    <div className="w-full h-[520px] rounded-2xl overflow-hidden border border-zinc-800/80 shadow-2xl relative z-10">
      <div ref={mapContainerRef} className="size-full bg-zinc-900" />
    </div>
  );
};
