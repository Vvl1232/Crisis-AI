import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { DisasterReport, Hospital, ShelterOrganization, RescueMission } from './src/types';

const createMarkerIcon = (color: string, label: string) =>
  L.divIcon({
    className: 'custom-aegis-marker',
    html: `<div style="background:${color};color:white;width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:11px;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);">${label}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
  });

const disasterIcon = createMarkerIcon('#dc2626', '!');
const hospitalIcon = createMarkerIcon('#2563eb', 'H');
const shelterIcon = createMarkerIcon('#059669', 'S');
const missionIcon = createMarkerIcon('#d97706', 'R');

interface DisasterMapProps {
  reports?: DisasterReport[];
  hospitals?: Hospital[];
  shelters?: ShelterOrganization[];
  missions?: RescueMission[];
  height?: string;
  center?: [number, number];
  zoom?: number;
}

export const DisasterMap: React.FC<DisasterMapProps> = ({
  reports = [],
  hospitals = [],
  shelters = [],
  missions = [],
  height = '380px',
  center = [18.515, 73.855],
  zoom = 12,
}) => {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 relative z-0" style={{ height }}>
      <MapContainer center={center} zoom={zoom} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {reports.map((r) => (
          <React.Fragment key={r.id}>
            <Marker position={[r.latitude, r.longitude]} icon={disasterIcon}>
              <Popup>
                <div className="text-xs space-y-1 min-w-[180px]">
                  <p className="font-bold text-red-700">{r.category} ({r.severity})</p>
                  <p className="font-medium text-slate-800">{r.area}, {r.city}</p>
                  <p className="text-slate-600">{r.description.slice(0, 90)}...</p>
                  <p className="text-slate-500">Affected: {r.affectedPeople} | Status: {r.status}</p>
                </div>
              </Popup>
            </Marker>
            {r.severity === 'Critical' && (
              <Circle
                center={[r.latitude, r.longitude]}
                radius={900}
                pathOptions={{ color: '#dc2626', fillColor: '#ef4444', fillOpacity: 0.15 }}
              />
            )}
          </React.Fragment>
        ))}

        {hospitals.map((h) => (
          <Marker key={h.id} position={[h.latitude, h.longitude]} icon={hospitalIcon}>
            <Popup>
              <div className="text-xs space-y-1 min-w-[180px]">
                <p className="font-bold text-blue-700">{h.name}</p>
                <p className="text-slate-600">{h.type} • {h.category}</p>
                <p className="font-medium text-emerald-700">
                  Available Beds: {h.capacity.availableBeds}/{h.capacity.totalBeds} (ICU: {h.capacity.availableIcuBeds})
                </p>
                <p className="text-slate-500">Ambulances: {h.capacity.availableAmbulances}</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {shelters.map((s) => (
          <Marker key={s.id} position={[s.latitude, s.longitude]} icon={shelterIcon}>
            <Popup>
              <div className="text-xs space-y-1 min-w-[180px]">
                <p className="font-bold text-emerald-700">{s.name}</p>
                <p className="text-slate-600 uppercase text-[10px]">{s.subtype.replace('_', ' ')}</p>
                <p className="font-medium text-slate-800">
                  Available Capacity: {s.totalCapacity - s.occupiedCapacity}/{s.totalCapacity}
                </p>
              </div>
            </Popup>
          </Marker>
        ))}

        {missions.map((m) => (
          <Marker key={m.id} position={[m.latitude + 0.003, m.longitude + 0.003]} icon={missionIcon}>
            <Popup>
              <div className="text-xs space-y-1 min-w-[180px]">
                <p className="font-bold text-amber-700">{m.id}: {m.title}</p>
                <p className="text-slate-600">Team: {m.assignedTeamName}</p>
                <p className="font-medium text-slate-800">Status: {m.status}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
