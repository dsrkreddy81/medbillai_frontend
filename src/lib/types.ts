export interface Document {
  id: string;
  filename: string;
  page_count: number | null;
  uploaded_at: string;
}

export interface DocumentDetail extends Document {
  file_path: string;
  extracted_text: string | null;
}

export interface ExtractedCode {
  id: string;
  cpt_code_raw: string;
  description: string | null;
  supporting_text: string | null;
  confidence: number | null;
  confirmed: boolean;
  cpt_code_id: string | null;
}

export interface BillingNote {
  id: string;
  document_id: string;
  patient_name: string | null;
  date_of_service: string | null;
  provider_name: string | null;
  clinical_summary: string | null;
  billing_narrative: string | null;
  status: "draft" | "reviewed" | "finalized";
  created_at: string;
  updated_at: string;
}

export interface ExtractedDiagnosis {
  id: string;
  icd10_code_raw: string;
  description: string | null;
  supporting_text: string | null;
  confidence: number | null;
  is_primary: boolean;
  icd10_code_id: string | null;
}

export interface BillingNoteDetail extends BillingNote {
  extracted_codes: ExtractedCode[];
  extracted_diagnoses: ExtractedDiagnosis[];
  document_filename: string | null;
}

export interface DashboardStats {
  total_notes: number;
  draft: number;
  reviewed: number;
  finalized: number;
  total_documents: number;
}
