export interface DisasterReport {
  id: string;
  category: string;
  severity: 'Low' | 'Moderate' | 'High' | 'Critical';
  area: string;
  city: string;
  description: string;
  affectedPeople: number;
  status: string;
  latitude: number;
  longitude: number;
}

export interface Hospital {
  id: string;
  name: string;
  type: string;
  category: string;
  latitude: number;
  longitude: number;
  capacity: {
    availableBeds: number;
    totalBeds: number;
    availableIcuBeds: number;
    availableAmbulances: number;
  };
}

export interface ShelterOrganization {
  id: string;
  name: string;
  subtype: string;
  totalCapacity: number;
  occupiedCapacity: number;
  latitude: number;
  longitude: number;
}

export interface RescueMission {
  id: string;
  title: string;
  assignedTeamName: string;
  status: string;
  latitude: number;
  longitude: number;
}
