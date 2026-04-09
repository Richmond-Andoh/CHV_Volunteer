export type Urgency = 'LOW' | 'MEDIUM' | 'CRITICAL';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type DiagnosisType = 'SYMPTOM' | 'MALNUTRITION';

export interface Case {
  id?: string;
  age: number;
  symptoms?: string;
  diagnosis: string;
  urgency: Urgency;
  recommendation?: string;
  location: string;
  timestamp: any; // Firestore Timestamp or Date
  type: DiagnosisType;
  malnutritionRisk?: RiskLevel;
  confidence?: number;
}

export interface Alert {
  id?: string;
  disease: string;
  location: string;
  message: string;
  timestamp: any;
  caseCount: number;
}
