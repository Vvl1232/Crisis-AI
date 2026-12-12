import React from 'react';
import { DisasterMap } from '../DisasterMap';
import { DisasterReport, Hospital, ShelterOrganization, RescueMission } from './types';

const sampleReports: DisasterReport[] = [
  {
    id: 'rep-1',
    category: 'Flooding',
    severity: 'Critical',
    area: 'Shivajinagar',
    city: 'Pune',
    description: 'Severe waterlogging reported near Mutha river bank; immediate evacuation support requested.',
    affectedPeople: 340,
    status: 'Active',
    latitude: 18.5308,
    longitude: 73.8475,
  },
  {
    id: 'rep-2',
    category: 'Power Outage',
    severity: 'High',
    area: 'Kothrud',
    city: 'Pune',
    description: 'Transformer failure affecting residential blocks and local clinic backup.',
    affectedPeople: 120,
    status: 'Dispatched',
    latitude: 18.5074,
    longitude: 73.8077,
  },
];

const sampleHospitals: Hospital[] = [
  {
    id: 'hosp-1',
    name: 'Sassoon General Hospital',
    type: 'Government',
    category: 'Trauma & Emergency',
    latitude: 18.5267,
    longitude: 73.8726,
    capacity: {
      availableBeds: 42,
      totalBeds: 180,
      availableIcuBeds: 8,
      availableAmbulances: 6,
    },
  },
];

const sampleShelters: ShelterOrganization[] = [
  {
    id: 'sh-1',
    name: 'Deccan Relief Center',
    subtype: 'community_hall',
    totalCapacity: 250,
    occupiedCapacity: 110,
    latitude: 18.5165,
    longitude: 73.8415,
  },
];

const sampleMissions: RescueMission[] = [
  {
    id: 'RM-104',
    title: 'Riverbank Boat Evacuation',
    assignedTeamName: 'NDRF Unit Alpha',
    status: 'In Progress',
    latitude: 18.528,
    longitude: 73.849,
  },
];

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <header className="max-w-6xl mx-auto mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-white">Crisis AI</h1>
          <p className="text-xs text-slate-400">Live Emergency &amp; Disaster Response Map</p>
        </div>
        <div className="flex gap-3 text-xs text-slate-300">
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-600 inline-block" /> Incident</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" /> Hospital</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-600 inline-block" /> Shelter</span>
          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-600 inline-block" /> Rescue</span>
        </div>
      </header>
      <main className="max-w-6xl mx-auto">
        <DisasterMap
          reports={sampleReports}
          hospitals={sampleHospitals}
          shelters={sampleShelters}
          missions={sampleMissions}
          height="calc(100vh - 110px)"
        />
      </main>
    </div>
  );
}
