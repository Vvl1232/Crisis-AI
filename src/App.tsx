import React, { useMemo, useState } from 'react';
import { DisasterMap } from '../DisasterMap';
import { DisasterReport, Hospital, ShelterOrganization, RescueMission } from './types';

const initialReports: DisasterReport[] = [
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
  {
    id: 'rep-3',
    category: 'Road Blockage',
    severity: 'Moderate',
    area: 'Hadapsar',
    city: 'Pune',
    description: 'Fallen tree blocking arterial road; emergency vehicles rerouted.',
    affectedPeople: 45,
    status: 'Active',
    latitude: 18.5089,
    longitude: 73.926,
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
  {
    id: 'hosp-2',
    name: 'Deenanath Mangeshkar Hospital',
    type: 'Private',
    category: 'Multi-Specialty',
    latitude: 18.5023,
    longitude: 73.8325,
    capacity: {
      availableBeds: 28,
      totalBeds: 140,
      availableIcuBeds: 5,
      availableAmbulances: 4,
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
  {
    id: 'sh-2',
    name: 'Aundh Civic Shelter',
    subtype: 'school_gym',
    totalCapacity: 180,
    occupiedCapacity: 65,
    latitude: 18.558,
    longitude: 73.8075,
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
  {
    id: 'RM-105',
    title: 'Kothrud Grid Restoration',
    assignedTeamName: 'Rapid Response Team B',
    status: 'En Route',
    latitude: 18.5074,
    longitude: 73.8077,
  },
];

type TabKey = 'incidents' | 'hospitals' | 'shelters' | 'rescue';

const severityBadge: Record<DisasterReport['severity'], string> = {
  Critical: 'bg-red-500/20 text-red-300 border-red-500/40',
  High: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  Moderate: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
  Low: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
};

export default function App() {
  const [reports, setReports] = useState<DisasterReport[]>(initialReports);
  const [activeTab, setActiveTab] = useState<TabKey>('incidents');
  const [severityFilter, setSeverityFilter] = useState<'All' | DisasterReport['severity']>('All');
  const [layers, setLayers] = useState({
    incidents: true,
    hospitals: true,
    shelters: true,
    rescue: true,
  });
  const [showReportModal, setShowReportModal] = useState(false);
  const [newCategory, setNewCategory] = useState('Flooding');
  const [newSeverity, setNewSeverity] = useState<DisasterReport['severity']>('High');
  const [newArea, setNewArea] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAffected, setNewAffected] = useState(50);

  const filteredReports = useMemo(() => {
    if (severityFilter === 'All') return reports;
    return reports.filter((r) => r.severity === severityFilter);
  }, [reports, severityFilter]);

  const stats = useMemo(() => {
    const totalAffected = reports.reduce((sum, r) => sum + r.affectedPeople, 0);
    const availableBeds = sampleHospitals.reduce((sum, h) => sum + h.capacity.availableBeds, 0);
    const totalBeds = sampleHospitals.reduce((sum, h) => sum + h.capacity.totalBeds, 0);
    const availableShelter = sampleShelters.reduce(
      (sum, s) => sum + (s.totalCapacity - s.occupiedCapacity),
      0
    );
    const totalShelter = sampleShelters.reduce((sum, s) => sum + s.totalCapacity, 0);
    return {
      totalAffected,
      availableBeds,
      totalBeds,
      availableShelter,
      totalShelter,
    };
  }, [reports]);

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleDispatch = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: r.status === 'Active' ? 'Dispatched' : 'Resolved' } : r))
    );
  };

  const handleAddReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArea.trim() || !newDescription.trim()) return;
    const created: DisasterReport = {
      id: `rep-${Date.now()}`,
      category: newCategory,
      severity: newSeverity,
      area: newArea.trim(),
      city: 'Pune',
      description: newDescription.trim(),
      affectedPeople: Number(newAffected) || 0,
      status: 'Active',
      latitude: 18.515 + (Math.random() - 0.5) * 0.03,
      longitude: 73.855 + (Math.random() - 0.5) * 0.03,
    };
    setReports((prev) => [created, ...prev]);
    setNewArea('');
    setNewDescription('');
    setShowReportModal(false);
    setActiveTab('incidents');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <h1 className="text-xl font-bold tracking-tight text-white">Crisis AI</h1>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                Pune Command Center
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Live Emergency &amp; Disaster Response Prototype
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => toggleLayer('incidents')}
              className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                layers.incidents
                  ? 'bg-red-500/15 border-red-500/40 text-red-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              ● Incidents ({filteredReports.length})
            </button>
            <button
              onClick={() => toggleLayer('hospitals')}
              className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                layers.hospitals
                  ? 'bg-blue-500/15 border-blue-500/40 text-blue-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              ● Hospitals ({sampleHospitals.length})
            </button>
            <button
              onClick={() => toggleLayer('shelters')}
              className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                layers.shelters
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              ● Shelters ({sampleShelters.length})
            </button>
            <button
              onClick={() => toggleLayer('rescue')}
              className={`px-2.5 py-1 rounded-lg text-xs border transition ${
                layers.rescue
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-500'
              }`}
            >
              ● Rescue ({sampleMissions.length})
            </button>
            <button
              onClick={() => setShowReportModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white transition"
            >
              + Report Incident
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <p className="text-xs text-slate-400">Active Incidents</p>
            <p className="text-2xl font-bold text-white mt-1">{reports.length}</p>
            <p className="text-xs text-red-400 mt-1">{stats.totalAffected} people affected</p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <p className="text-xs text-slate-400">Hospital Beds Available</p>
            <p className="text-2xl font-bold text-white mt-1">
              {stats.availableBeds} <span className="text-sm font-normal text-slate-400">/ {stats.totalBeds}</span>
            </p>
            <p className="text-xs text-blue-400 mt-1">{sampleHospitals.length} emergency hospitals</p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <p className="text-xs text-slate-400">Shelter Capacity Free</p>
            <p className="text-2xl font-bold text-white mt-1">
              {stats.availableShelter}{' '}
              <span className="text-sm font-normal text-slate-400">/ {stats.totalShelter}</span>
            </p>
            <p className="text-xs text-emerald-400 mt-1">{sampleShelters.length} active relief centers</p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            <p className="text-xs text-slate-400">Rescue Missions</p>
            <p className="text-2xl font-bold text-white mt-1">{sampleMissions.length}</p>
            <p className="text-xs text-amber-400 mt-1">Teams deployed in field</p>
          </div>
        </section>

        {/* Main Workspace: Map + Side Panel */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 xl:col-span-8">
            <DisasterMap
              reports={layers.incidents ? filteredReports : []}
              hospitals={layers.hospitals ? sampleHospitals : []}
              shelters={layers.shelters ? sampleShelters : []}
              missions={layers.rescue ? sampleMissions : []}
              height="540px"
            />
          </div>

          <aside className="lg:col-span-5 xl:col-span-4 bg-slate-900/90 border border-slate-800 rounded-xl flex flex-col h-[540px]">
            {/* Tabs */}
            <div className="grid grid-cols-4 border-b border-slate-800 text-xs font-medium">
              {(['incidents', 'hospitals', 'shelters', 'rescue'] as TabKey[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-2.5 capitalize transition ${
                    activeTab === tab
                      ? 'text-white border-b-2 border-red-500 bg-slate-800/60'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-3 overflow-y-auto space-y-2.5 flex-1">
              {activeTab === 'incidents' && (
                <>
                  <div className="flex items-center gap-1.5 flex-wrap pb-1">
                    {(['All', 'Critical', 'High', 'Moderate', 'Low'] as const).map((sev) => (
                      <button
                        key={sev}
                        onClick={() => setSeverityFilter(sev)}
                        className={`px-2 py-0.5 rounded text-[11px] border ${
                          severityFilter === sev
                            ? 'bg-slate-700 border-slate-500 text-white'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                  {filteredReports.map((r) => (
                    <div key={r.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-sm text-white">{r.category}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border ${severityBadge[r.severity]}`}>
                          {r.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300">{r.area}, {r.city}</p>
                      <p className="text-xs text-slate-400">{r.description}</p>
                      <div className="flex items-center justify-between pt-1 text-[11px] text-slate-400">
                        <span>Affected: {r.affectedPeople} • {r.status}</span>
                        <button
                          onClick={() => handleDispatch(r.id)}
                          className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200"
                        >
                          {r.status === 'Active' ? 'Dispatch' : r.status === 'Dispatched' ? 'Resolve' : 'Resolved'}
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}

              {activeTab === 'hospitals' &&
                sampleHospitals.map((h) => {
                  const pct = Math.round((h.capacity.availableBeds / h.capacity.totalBeds) * 100);
                  return (
                    <div key={h.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1.5">
                      <p className="font-semibold text-sm text-blue-300">{h.name}</p>
                      <p className="text-xs text-slate-400">{h.type} • {h.category}</p>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-slate-300">
                        Beds: {h.capacity.availableBeds}/{h.capacity.totalBeds} • ICU: {h.capacity.availableIcuBeds} • Ambulances: {h.capacity.availableAmbulances}
                      </p>
                    </div>
                  );
                })}

              {activeTab === 'shelters' &&
                sampleShelters.map((s) => {
                  const free = s.totalCapacity - s.occupiedCapacity;
                  const pct = Math.round((s.occupiedCapacity / s.totalCapacity) * 100);
                  return (
                    <div key={s.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1.5">
                      <p className="font-semibold text-sm text-emerald-300">{s.name}</p>
                      <p className="text-[11px] uppercase text-slate-400">{s.subtype.replace('_', ' ')}</p>
                      <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="text-xs text-slate-300">
                        Available: {free} / {s.totalCapacity} ({pct}% occupied)
                      </p>
                    </div>
                  );
                })}

              {activeTab === 'rescue' &&
                sampleMissions.map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-slate-950/80 border border-slate-800 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-amber-300">{m.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                        {m.status}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">Mission ID: {m.id}</p>
                    <p className="text-xs text-slate-300">Assigned: {m.assignedTeamName}</p>
                  </div>
                ))}
            </div>
          </aside>
        </main>
      </div>

      {/* Report Incident Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={handleAddReport}
            className="bg-slate-900 border border-slate-700 rounded-xl p-5 w-full max-w-md space-y-3"
          >
            <h2 className="text-base font-bold text-white">Report New Incident</h2>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  <option>Flooding</option>
                  <option>Power Outage</option>
                  <option>Fire</option>
                  <option>Road Blockage</option>
                  <option>Medical Emergency</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Severity</label>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as DisasterReport['severity'])}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                >
                  <option>Critical</option>
                  <option>High</option>
                  <option>Moderate</option>
                  <option>Low</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs text-slate-400 mb-1">Area</label>
                <input
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  placeholder="e.g. Baner"
                  required
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1">Affected People</label>
                <input
                  type="number"
                  min={1}
                  value={newAffected}
                  onChange={(e) => setNewAffected(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-400 mb-1">Description</label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
                required
                placeholder="Describe the situation..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="px-3 py-1.5 rounded-lg text-xs bg-slate-800 text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-red-600 hover:bg-red-500 text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
