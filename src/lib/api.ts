const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || `API error: ${res.status}`);
  }

  return res.json();
}

// Documents
export async function uploadDocument(file: File) {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(`${API_BASE}/documents/upload`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(error.detail || "Upload failed");
  }

  return res.json();
}

export async function getDocuments() {
  return fetchAPI<import("./types").Document[]>("/documents");
}

export async function getDocument(id: string) {
  return fetchAPI<import("./types").DocumentDetail>(`/documents/${id}`);
}

// Billing Notes
export async function getBillingNotes(params?: {
  status?: string;
  search?: string;
}) {
  const query = new URLSearchParams();
  if (params?.status) query.set("status", params.status);
  if (params?.search) query.set("search", params.search);
  const qs = query.toString();
  return fetchAPI<import("./types").BillingNote[]>(
    `/billing-notes${qs ? `?${qs}` : ""}`
  );
}

export async function getBillingNote(id: string) {
  return fetchAPI<import("./types").BillingNoteDetail>(`/billing-notes/${id}`);
}

export async function updateBillingNote(
  id: string,
  data: Partial<import("./types").BillingNote>
) {
  return fetchAPI<import("./types").BillingNote>(`/billing-notes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function deleteBillingNote(id: string) {
  return fetchAPI<{ detail: string }>(`/billing-notes/${id}`, {
    method: "DELETE",
  });
}

export async function confirmCode(noteId: string, codeId: string, confirmed: boolean) {
  return fetchAPI<{ detail: string; confirmed: boolean }>(
    `/billing-notes/${noteId}/codes/${codeId}/confirm`,
    {
      method: "PATCH",
      body: JSON.stringify({ confirmed }),
    }
  );
}

// CPT Code Management
export async function updateCode(
  noteId: string,
  codeId: string,
  data: { cpt_code_raw?: string; description?: string; supporting_text?: string; confidence?: number | null }
) {
  return fetchAPI<import("./types").ExtractedCode>(
    `/billing-notes/${noteId}/codes/${codeId}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
}

export async function deleteCode(noteId: string, codeId: string) {
  return fetchAPI<{ detail: string }>(
    `/billing-notes/${noteId}/codes/${codeId}`,
    { method: "DELETE" }
  );
}

export async function addCode(
  noteId: string,
  data: { cpt_code_raw: string; description?: string; supporting_text?: string; confidence?: number | null }
) {
  return fetchAPI<import("./types").ExtractedCode>(
    `/billing-notes/${noteId}/codes`,
    { method: "POST", body: JSON.stringify(data) }
  );
}

// ICD-10 Diagnosis Management
export async function updateDiagnosis(
  noteId: string,
  diagId: string,
  data: { icd10_code_raw?: string; description?: string; supporting_text?: string; confidence?: number | null; is_primary?: boolean }
) {
  return fetchAPI<import("./types").ExtractedDiagnosis>(
    `/billing-notes/${noteId}/diagnoses/${diagId}`,
    { method: "PUT", body: JSON.stringify(data) }
  );
}

export async function deleteDiagnosis(noteId: string, diagId: string) {
  return fetchAPI<{ detail: string }>(
    `/billing-notes/${noteId}/diagnoses/${diagId}`,
    { method: "DELETE" }
  );
}

export async function addDiagnosis(
  noteId: string,
  data: { icd10_code_raw: string; description?: string; supporting_text?: string; confidence?: number | null; is_primary?: boolean }
) {
  return fetchAPI<import("./types").ExtractedDiagnosis>(
    `/billing-notes/${noteId}/diagnoses`,
    { method: "POST", body: JSON.stringify(data) }
  );
}

// Dashboard
export async function getDashboardStats() {
  return fetchAPI<import("./types").DashboardStats>("/billing-notes/stats");
}

// PDF
export function getDocumentPdfUrl(documentId: string) {
  return `${API_BASE}/documents/${documentId}/download`;
}
