export type BloodGroup = "A+" | "A-" | "B+" | "B-" | "AB+" | "AB-" | "O+" | "O-";
export type UrgencyLevel = "low" | "medium" | "high" | "critical";
export type RequestStatus = "pending" | "accepted" | "completed" | "cancelled";

export interface UserProfile {
  uid: string;
  full_name: string;
  phone: string;
  blood_group: BloodGroup;
  latitude: number;
  longitude: number;
  city: string;
  last_donation_date?: string;
  available: boolean;
  profile_image?: string;
  created_at: string;
}

export interface EmergencyRequest {
  id: string;
  patient_name: string;
  blood_group: BloodGroup;
  hospital_name: string;
  latitude: number;
  longitude: number;
  urgency: UrgencyLevel;
  created_by: string;
  accepted_by?: string;
  status: RequestStatus;
  created_at: string;
}

export interface RequestResponse {
  id: string;
  request_id: string;
  donor_id: string;
  accepted: boolean;
  created_at: string;
}
