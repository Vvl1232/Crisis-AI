import React, { useEffect, useMemo, useState } from 'react';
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

type NavView = 'overview' | 'incidents' | 'hospitals' | 'shelters' | 'rescue';

const navItems: { id: NavView; label: string; short: string }[] = [
  { id: 'overview', label: 'Command Overview', short: 'OV' },
  { id: 'incidents', label: 'Incidents', short: 'IN' },
  { id: 'hospitals', label: 'Hospitals', short: 'HO' },
  { id: 'shelters', label: 'Shelters', short: 'SH' },
  { id: 'rescue', label: 'Rescue Missions', short: 'RM' },
];

export default function App() {
  const [reports, setReports] = useState<DisasterReport[]>(initialReports);
  const [activeView, setActiveView] = useState<NavView>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | DisasterReport['severity']>('All');
  const [layers, setLayers] = useState({
    incidents: true,
    hospitals: true,
    shelters: true,
    rescue: true,
  });

  const [selectedIncident, setSelectedIncident] = useState<DisasterReport | null>(null);
  const [showReportModal, setShowReportModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [newCategory, setNewCategory] = useState('Flooding');
  const [newSeverity, setNewSeverity] = useState<DisasterReport['severity']>('High');
  const [newArea, setNewArea] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newAffected, setNewAffected] = useState(50);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowReportModal(false);
        setSelectedIncident(null);
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reports.filter((r) => {
      const matchesSeverity = severityFilter === 'All' || r.severity === severityFilter;
      const matchesQuery =
        !q ||
        r.category.toLowerCase().includes(q) ||
        r.area.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        r.status.toLowerCase().includes(q);
      return matchesSeverity && matchesQuery;
    });
  }, [reports, severityFilter, searchQuery]);

  const stats = useMemo(() => {
    const criticalCount = reports.filter((r) => r.severity === 'Critical').length;
    const totalAffected = reports.reduce((sum, r) => sum + r.affectedPeople, 0);
    const availableBeds = sampleHospitals.reduce((sum, h) => sum + h.capacity.availableBeds, 0);
    const totalBeds = sampleHospitals.reduce((sum, h) => sum + h.capacity.totalBeds, 0);
    const availableShelter = sampleShelters.reduce(
      (sum, s) => sum + (s.totalCapacity - s.occupiedCapacity),
      0
    );
    const totalShelter = sampleShelters.reduce((sum, s) => sum + s.totalCapacity, 0);
    return { criticalCount, totalAffected, availableBeds, totalBeds, availableShelter, totalShelter };
  }, [reports]);

  const handleAdvanceStatus = (id: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const nextStatus =
          r.status === 'Active' ? 'Dispatched' : r.status === 'Dispatched' ? 'Resolved' : 'Resolved';
        const updated = { ...r, status: nextStatus };
        if (selectedIncident?.id === id) setSelectedIncident(updated);
        showToast(`Incident ${r.area} marked as ${nextStatus}`);
        return updated;
      })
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
    showToast(`New ${created.severity} incident reported in ${created.area}`);
  };

  const isDark = theme === 'dark';
  const shellBg = isDark ? 'bg-[#0B1220] text-[#F1F5F9]' : 'bg-slate-50 text-slate-900';
  const surfaceBg = isDark ? 'bg-[#101B2D] border-[#263449]' : 'bg-white border-slate-200';
  const cardBg = isDark ? 'bg-[#162235] border-[#263449]' : 'bg-white border-slate-200';
  const mutedText = isDark ? 'text-[#94A3B8]' : 'text-slate-500';

  const severityBadge = (sev: DisasterReport['severity']) => {
    switch (sev) {
      case 'Critical':
        return 'bg-[#DC4545]/15 text-[#DC4545] border-[#DC4545]/40';
      case 'High':
        return 'bg-[#E9A23B]/15 text-[#E9A23B] border-[#E9A23B]/40';
      case 'Moderate':
        return 'bg-[#3478F6]/15 text-[#3478F6] border-[#3478F6]/40';
      default:
        return 'bg-slate-500/15 text-slate-400 border-slate-500/30';
    }
  };

  const statusBadge = (status: string) => {
    if (status === 'Resolved') return 'bg-[#16A36A]/15 text-[#16A36A] border-[#16A36A]/40';
    if (status === 'Dispatched' || status === 'In Progress')
      return 'bg-[#3478F6]/15 text-[#3478F6] border-[#3478F6]/40';
    return 'bg-[#E9A23B]/15 text-[#E9A23B] border-[#E9A23B]/40';
  };

  const currentNavLabel = navItems.find((n) => n.id === activeView)?.label ?? 'Command Overview';

  return (
    <div className={`min-h-screen flex ${shellBg} transition-colors`}>
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        aria-label="Primary Navigation"
        className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col border-r transition-all duration-200 ${surfaceBg} ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        } ${mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}
      >
        <div className="h-14 px-3.5 flex items-center justify-between border-b border-inherit">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-lg bg-[#3478F6]/15 border border-[#3478F6]/40 flex items-center justify-center shrink-0">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22B8CF]" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight truncate">
                <span className="font-bold text-sm tracking-tight block">Crisis AI</span>
                <span className={`text-[11px] ${mutedText}`}>Pune Command</span>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className={`hidden lg:inline-flex p-1.5 rounded-md text-xs hover:bg-slate-800/40 ${mutedText}`}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? '»' : '«'}
          </button>
        </div>

        <nav className="flex-1 p-2.5 space-y-1">
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveView(item.id);
                  setMobileNavOpen(false);
                }}
                title={sidebarCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-2.5 py-2 rounded-lg text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-[#3478F6] ${
                  active
                    ? 'bg-[#3478F6]/15 text-[#3478F6] border border-[#3478F6]/30'
                    : `${mutedText} hover:bg-slate-800/30 border border-transparent`
                }`}
              >
                <span className="w-6 h-6 rounded bg-slate-800/40 flex items-center justify-center text-[10px] font-bold shrink-0">
                  {item.short}
                </span>
                {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {!sidebarCollapsed && (
          <div className="p-3 border-t border-inherit text-[11px] space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#16A36A]" />
              <span className="font-medium">System Operational</span>
            </div>
            <p className={mutedText}>Static Prototype • Pune</p>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className={`h-14 px-4 lg:px-6 border-b flex items-center justify-between gap-3 ${surfaceBg}`}>
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-1.5 rounded-md border border-inherit text-xs"
              aria-label="Open navigation menu"
            >
              ☰
            </button>
            <div className="truncate">
              <div className={`text-[11px] ${mutedText}`}>Crisis AI / {currentNavLabel}</div>
              <h1 className="text-sm font-semibold truncate">{currentNavLabel}</h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search area, category, status..."
              aria-label="Search incidents and resources"
              className={`hidden sm:block w-56 md:w-64 px-3 py-1.5 rounded-lg text-xs border focus:outline-none focus:ring-2 focus:ring-[#3478F6] ${
                isDark
                  ? 'bg-[#0B1220] border-[#263449] text-slate-100 placeholder:text-slate-500'
                  : 'bg-slate-100 border-slate-300 text-slate-900'
              }`}
            />
            <button
              type="button"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              className={`px-2.5 py-1.5 rounded-lg text-xs border ${cardBg}`}
              aria-label="Toggle color theme"
            >
              {isDark ? 'Light' : 'Dark'}
            </button>
            <button
              type="button"
              onClick={() => setShowReportModal(true)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#2563EB] text-white transition focus:outline-none focus:ring-2 focus:ring-[#3478F6]"
            >
              + Report Incident
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 lg:p-6 space-y-5 max-w-[1440px] w-full mx-auto">
          {/* KPI Strip */}
          <section aria-label="Key Operational Metrics" className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
            <div className={`rounded-xl border p-4 ${cardBg}`}>
              <p className={`text-xs font-medium ${mutedText}`}>Active Incidents</p>
              <p className="text-2xl font-bold tabular-nums mt-1">{reports.length}</p>
              <p className="text-xs text-[#DC4545] mt-1">
                {stats.criticalCount} critical • {stats.totalAffected} affected
              </p>
            </div>
            <div className={`rounded-xl border p-4 ${cardBg}`}>
              <p className={`text-xs font-medium ${mutedText}`}>Hospital Beds Available</p>
              <p className="text-2xl font-bold tabular-nums mt-1">
                {stats.availableBeds}{' '}
                <span className={`text-sm font-normal ${mutedText}`}>/ {stats.totalBeds}</span>
              </p>
              <p className="text-xs text-[#3478F6] mt-1">{sampleHospitals.length} emergency hospitals</p>
            </div>
            <div className={`rounded-xl border p-4 ${cardBg}`}>
              <p className={`text-xs font-medium ${mutedText}`}>Shelter Capacity Free</p>
              <p className="text-2xl font-bold tabular-nums mt-1">
                {stats.availableShelter}{' '}
                <span className={`text-sm font-normal ${mutedText}`}>/ {stats.totalShelter}</span>
              </p>
              <p className="text-xs text-[#16A36A] mt-1">{sampleShelters.length} active relief centers</p>
            </div>
            <div className={`rounded-xl border p-4 ${cardBg}`}>
              <p className={`text-xs font-medium ${mutedText}`}>Rescue Missions</p>
              <p className="text-2xl font-bold tabular-nums mt-1">{sampleMissions.length}</p>
              <p className="text-xs text-[#E9A23B] mt-1">Teams deployed in field</p>
            </div>
          </section>

          {/* View: Overview */}
          {activeView === 'overview' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-8 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold">Live Geospatial Situation Map</h2>
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ['incidents', 'Incidents', '#DC4545'],
                        ['hospitals', 'Hospitals', '#3478F6'],
                        ['shelters', 'Shelters', '#16A36A'],
                        ['rescue', 'Rescue', '#E9A23B'],
                      ] as const
                    ).map(([key, label, color]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setLayers((prev) => ({ ...prev, [key]: !prev[key] }))}
                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition ${
                          layers[key] ? cardBg : `opacity-50 ${cardBg}`
                        }`}
                      >
                        <span className="inline-block w-2 h-2 rounded-full mr-1.5" style={{ background: color }} />
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <DisasterMap
                  reports={layers.incidents ? filteredReports : []}
                  hospitals={layers.hospitals ? sampleHospitals : []}
                  shelters={layers.shelters ? sampleShelters : []}
                  missions={layers.rescue ? sampleMissions : []}
                  height="520px"
                />
              </div>

              <div className={`lg:col-span-4 rounded-xl border p-4 flex flex-col h-[560px] ${cardBg}`}>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-semibold">Priority Incidents</h2>
                  <button
                    type="button"
                    onClick={() => setActiveView('incidents')}
                    className="text-xs text-[#3478F6] hover:underline"
                  >
                    View all
                  </button>
                </div>
                <div className="space-y-2.5 overflow-y-auto flex-1 pr-1">
                  {filteredReports.length === 0 ? (
                    <p className={`text-xs py-8 text-center ${mutedText}`}>No incidents match your filter.</p>
                  ) : (
                    filteredReports.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedIncident(r)}
                        className={`w-full text-left p-3 rounded-lg border transition hover:border-[#3478F6]/60 ${
                          isDark ? 'bg-[#0B1220] border-[#263449]' : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs">{r.category}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${severityBadge(r.severity)}`}>
                            {r.severity}
                          </span>
                        </div>
                        <p className={`text-xs mt-1 ${mutedText}`}>
                          {r.area}, {r.city} • {r.affectedPeople} affected
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className={`text-[10px] px-2 py-0.5 rounded border ${statusBadge(r.status)}`}>
                            {r.status}
                          </span>
                          <span className="text-[11px] text-[#3478F6]">Inspect →</span>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* View: Incidents Table */}
          {activeView === 'incidents' && (
            <section className={`rounded-xl border overflow-hidden ${cardBg}`}>
              <div className="p-4 border-b border-inherit flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold">Incident Operations Log</h2>
                  <p className={`text-xs ${mutedText}`}>Filter by severity or click a row to inspect and dispatch.</p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Critical', 'High', 'Moderate', 'Low'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverityFilter(sev)}
                      className={`px-2.5 py-1 rounded-md text-xs border ${
                        severityFilter === sev
                          ? 'bg-[#3478F6] border-[#3478F6] text-white'
                          : `${cardBg} ${mutedText}`
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className={`border-b border-inherit ${mutedText}`}>
                    <tr>
                      <th className="py-3 px-4 font-medium">Category</th>
                      <th className="py-3 px-4 font-medium">Location</th>
                      <th className="py-3 px-4 font-medium">Severity</th>
                      <th className="py-3 px-4 font-medium">Affected</th>
                      <th className="py-3 px-4 font-medium">Status</th>
                      <th className="py-3 px-4 font-medium text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-inherit">
                    {filteredReports.map((r) => (
                      <tr
                        key={r.id}
                        onClick={() => setSelectedIncident(r)}
                        className="cursor-pointer hover:bg-[#3478F6]/5"
                      >
                        <td className="py-3 px-4 font-medium">{r.category}</td>
                        <td className="py-3 px-4">{r.area}, {r.city}</td>
                        <td className="py-3 px-4">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border ${severityBadge(r.severity)}`}>
                            {r.severity}
                          </span>
                        </td>
                        <td className="py-3 px-4 tabular-nums">{r.affectedPeople}</td>
                        <td className="py-3 px-4">
                          <span className={`text-[10px] px-2 py-0.5 rounded border ${statusBadge(r.status)}`}>
                            {r.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAdvanceStatus(r.id);
                            }}
                            className="px-2.5 py-1 rounded bg-[#3478F6]/15 text-[#3478F6] hover:bg-[#3478F6]/25 font-medium"
                          >
                            {r.status === 'Active' ? 'Dispatch' : r.status === 'Dispatched' ? 'Resolve' : 'Resolved'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* View: Hospitals */}
          {activeView === 'hospitals' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sampleHospitals.map((h) => {
                const pct = Math.round((h.capacity.availableBeds / h.capacity.totalBeds) * 100);
                return (
                  <div key={h.id} className={`rounded-xl border p-4 space-y-3 ${cardBg}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-sm">{h.name}</h3>
                        <p className={`text-xs ${mutedText}`}>{h.type} • {h.category}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#3478F6] tabular-nums">{pct}% beds free</span>
                    </div>
                    <div className="w-full bg-slate-800/50 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#3478F6] h-full" style={{ width: `${pct}%` }} />
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-xs pt-1">
                      <div>
                        <span className={mutedText}>Beds</span>
                        <p className="font-semibold tabular-nums">{h.capacity.availableBeds}/{h.capacity.totalBeds}</p>
                      </div>
                      <div>
                        <span className={mutedText}>ICU Beds</span>
                        <p className="font-semibold tabular-nums">{h.capacity.availableIcuBeds}</p>
                      </div>
                      <div>
                        <span className={mutedText}>Ambulances</span>
                        <p className="font-semibold tabular-nums">{h.capacity.availableAmbulances}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* View: Shelters */}
          {activeView === 'shelters' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sampleShelters.map((s) => {
                const free = s.totalCapacity - s.occupiedCapacity;
                const pct = Math.round((s.occupiedCapacity / s.totalCapacity) * 100);
                return (
                  <div key={s.id} className={`rounded-xl border p-4 space-y-3 ${cardBg}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-sm">{s.name}</h3>
                        <p className={`text-[11px] uppercase ${mutedText}`}>{s.subtype.replace('_', ' ')}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#16A36A] tabular-nums">{free} spots free</span>
                    </div>
                    <div className="w-full bg-slate-800/50 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#16A36A] h-full" style={{ width: `${pct}%` }} />
                    </div>
                    <p className={`text-xs ${mutedText}`}>
                      Occupied: {s.occupiedCapacity} / {s.totalCapacity} ({pct}%)
                    </p>
                  </div>
                );
              })}
            </section>
          )}

          {/* View: Rescue */}
          {activeView === 'rescue' && (
            <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sampleMissions.map((m) => (
                <div key={m.id} className={`rounded-xl border p-4 space-y-2 ${cardBg}`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-sm">{m.title}</h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${statusBadge(m.status)}`}>
                      {m.status}
                    </span>
                  </div>
                  <p className={`text-xs ${mutedText}`}>Mission ID: {m.id}</p>
                  <p className="text-xs">Assigned Team: <span className="font-medium">{m.assignedTeamName}</span></p>
                </div>
              ))}
            </section>
          )}
        </main>
      </div>

      {/* Incident Detail Drawer */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-black/60 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Incident Details">
          <div className={`w-full max-w-md h-full border-l p-5 flex flex-col justify-between ${surfaceBg}`}>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className={`text-[11px] px-2.5 py-0.5 rounded-full border ${severityBadge(selectedIncident.severity)}`}>
                  {selectedIncident.severity}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedIncident(null)}
                  className={`text-xs px-2 py-1 rounded ${mutedText} hover:bg-slate-800/40`}
                >
                  Close (Esc)
                </button>
              </div>
              <div>
                <h2 className="text-lg font-bold">{selectedIncident.category}</h2>
                <p className={`text-xs ${mutedText}`}>{selectedIncident.area}, {selectedIncident.city}</p>
              </div>
              <p className="text-sm leading-relaxed">{selectedIncident.description}</p>
              <div className={`rounded-lg border p-3 text-xs space-y-1.5 ${cardBg}`}>
                <div className="flex justify-between">
                  <span className={mutedText}>Status</span>
                  <span className="font-semibold">{selectedIncident.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedText}>Affected People</span>
                  <span className="font-semibold tabular-nums">{selectedIncident.affectedPeople}</span>
                </div>
                <div className="flex justify-between">
                  <span className={mutedText}>Coordinates</span>
                  <span className="tabular-nums">{selectedIncident.latitude.toFixed(4)}, {selectedIncident.longitude.toFixed(4)}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleAdvanceStatus(selectedIncident.id)}
              className="w-full py-2.5 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#2563EB] text-white"
            >
              {selectedIncident.status === 'Active'
                ? 'Dispatch Response Team'
                : selectedIncident.status === 'Dispatched'
                ? 'Mark as Resolved'
                : 'Incident Resolved'}
            </button>
          </div>
        </div>
      )}

      {/* Report Incident Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" role="dialog" aria-modal="true" aria-label="Report New Incident">
          <form onSubmit={handleAddReport} className={`border rounded-xl p-5 w-full max-w-md space-y-3.5 ${surfaceBg}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Report New Incident</h2>
              <button type="button" onClick={() => setShowReportModal(false)} className={`text-xs ${mutedText}`}>
                ✕
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={`block text-xs mb-1 ${mutedText}`}>Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className={`w-full border rounded-lg px-2.5 py-1.5 text-xs ${cardBg}`}
                >
                  <option>Flooding</option>
                  <option>Power Outage</option>
                  <option>Fire</option>
                  <option>Road Blockage</option>
                  <option>Medical Emergency</option>
                </select>
              </div>
              <div>
                <label className={`block text-xs mb-1 ${mutedText}`}>Severity</label>
                <select
                  value={newSeverity}
                  onChange={(e) => setNewSeverity(e.target.value as DisasterReport['severity'])}
                  className={`w-full border rounded-lg px-2.5 py-1.5 text-xs ${cardBg}`}
                >
                  <option>Critical</option>
                  <option>High</option>
                  <option>Moderate</option>
                  <option>Low</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={`block text-xs mb-1 ${mutedText}`}>Area *</label>
                <input
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  placeholder="e.g. Baner"
                  required
                  className={`w-full border rounded-lg px-2.5 py-1.5 text-xs ${cardBg}`}
                />
              </div>
              <div>
                <label className={`block text-xs mb-1 ${mutedText}`}>Affected People</label>
                <input
                  type="number"
                  min={1}
                  value={newAffected}
                  onChange={(e) => setNewAffected(Number(e.target.value))}
                  className={`w-full border rounded-lg px-2.5 py-1.5 text-xs ${cardBg}`}
                />
              </div>
            </div>
            <div>
              <label className={`block text-xs mb-1 ${mutedText}`}>Description *</label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                rows={3}
                required
                placeholder="Describe the situation..."
                className={`w-full border rounded-lg px-2.5 py-1.5 text-xs ${cardBg}`}
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className={`px-3 py-1.5 rounded-lg text-xs border ${cardBg}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#3478F6] hover:bg-[#2563EB] text-white"
              >
                Submit Report
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-50 px-4 py-2.5 rounded-lg bg-[#162235] border border-[#3478F6]/50 text-xs text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
