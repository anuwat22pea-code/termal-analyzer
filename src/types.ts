export type RiskLevel = "NORMAL" | "MONITOR" | "URGENT" | "CRITICAL";

export type MaintenanceStatus = "pending" | "in_progress" | "resolved";

export interface HotSpotAnalysis {
  riskLevel: RiskLevel;
  equipmentType: string;
  estimatedMaxTemp: number;
  estimatedDeltaT: number;
  detectedLocations: string[];
  potentialIssues: string[];
  riskDescription: string;
  recommendations: string[];
  maintenanceWindow: string;
}

export interface AnalysisRecord {
  id: string;
  title: string;
  date: string;
  imageUrl: string;
  analysis: HotSpotAnalysis;
  deviceCategory: string;
  ambientTemp?: number;
  estimatedHotSpotTemp?: number;
  status: MaintenanceStatus;
  notes?: string;
  equipmentName?: string;
}

export interface ElectricalStandard {
  id: string;
  name: string;
  organization: string;
  description: string;
  levels: {
    range: string;
    level: RiskLevel;
    title: string;
    action: string;
    colorClass: string;
  }[];
}
