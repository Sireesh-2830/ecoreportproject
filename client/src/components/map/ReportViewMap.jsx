import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import { STATUS_CONFIG, getImageUrl } from '../../utils/formatters';

const getPinColor = (status) => {
  switch (status) {
    case 'Resolved': return '#059669'; // Emerald
    case 'In Progress': return '#4f46e5'; // Indigo
    case 'Approved': return '#7c3aed'; // Purple
    case 'Under Review': return '#d97706'; // Amber
    case 'Rejected': return '#e11d48'; // Rose
    default: return '#2563eb'; // Blue
  }
};

const createMarkerIcon = (status) => {
  const color = getPinColor(status);
  return L.divIcon({
    className: 'custom-view-marker',
    html: `<div style="background-color: ${color}; width: 28px; height: 28px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.3); border: 2px solid white;">
      <div style="width: 8px; height: 8px; background-color: white; border-radius: 50%; transform: rotate(45deg);"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28]
  });
};

const ReportViewMap = ({
  reports = [],
  singleReport = null,
  height = '400px',
  onMarkerClick
}) => {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    const items = singleReport ? [singleReport] : reports;
    const validCoords = items.filter(r => r && r.latitude && r.longitude);

    let center = [12.9716, 77.5946];
    let zoom = 12;

    if (validCoords.length > 0) {
      center = [validCoords[0].latitude, validCoords[0].longitude];
      if (validCoords.length === 1) zoom = 15;
    }

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center,
        zoom,
        scrollWheelZoom: false
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    const map = mapInstanceRef.current;
    const markersLayer = markersLayerRef.current;

    markersLayer.clearLayers();

    const bounds = [];

    validCoords.forEach((report) => {
      const lat = parseFloat(report.latitude);
      const lng = parseFloat(report.longitude);
      bounds.push([lat, lng]);

      const marker = L.marker([lat, lng], {
        icon: createMarkerIcon(report.status)
      });

      const popupHtml = `
        <div style="min-width: 180px; font-family: inherit;">
          ${report.imageUrl ? `<img src="${getImageUrl(report.imageUrl)}" alt="${report.title}" style="width:100%; height:90px; object-fit:cover; border-radius:6px; margin-bottom:8px;" />` : ''}
          <div style="font-size:11px; font-weight:700; color:#166534; text-transform:uppercase; margin-bottom:2px;">${report.category}</div>
          <div style="font-size:13px; font-weight:700; color:#111827; margin-bottom:4px; line-height:1.2;">${report.title}</div>
          <div style="font-size:12px; color:#4b5563; margin-bottom:6px;">${report.locality ? `${report.locality}, ` : ''}${report.city}</div>
          <div style="display:inline-block; font-size:11px; padding:2px 8px; border-radius:12px; font-weight:600; background-color:#e0f2fe; color:#0369a1;">
            ${report.status}
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);

      if (onMarkerClick) {
        marker.on('click', () => onMarkerClick(report));
      }

      marker.addTo(markersLayer);
    });

    if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    } else if (bounds.length === 1) {
      map.setView(bounds[0], 15);
    }

    return () => {
      // cleanup handled below
    };
  }, [reports, singleReport, onMarkerClick]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  return (
    <div className="relative rounded-xl overflow-hidden border border-gray-200 shadow-sm bg-gray-50">
      <div ref={mapContainerRef} style={{ height }} className="w-full z-10" />
    </div>
  );
};

export default ReportViewMap;
