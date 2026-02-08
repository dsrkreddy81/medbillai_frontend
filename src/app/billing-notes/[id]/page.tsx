"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { CPTCodeTable } from "@/components/cpt-code-table";
import { DiagnosisTable } from "@/components/diagnosis-table";
import { PdfViewer } from "@/components/pdf-viewer";
import {
  getBillingNote,
  updateBillingNote,
  deleteBillingNote,
  getDocumentPdfUrl,
} from "@/lib/api";
import { BillingNoteDetail } from "@/lib/types";
import {
  Loader2,
  ArrowLeft,
  Calendar,
  User,
  FileText,
  Trash2,
  Download,
  Stethoscope,
  ClipboardList,
} from "lucide-react";
import Link from "next/link";

const statusColors: Record<string, string> = {
  draft: "bg-yellow-500",
  reviewed: "bg-blue-500",
  finalized: "bg-green-600",
};

const statusTransitions: Record<string, { label: string; next: string }> = {
  draft: { label: "Mark as Reviewed", next: "reviewed" },
  reviewed: { label: "Finalize", next: "finalized" },
};

function exportAsCSV(note: BillingNoteDetail) {
  const lines = [
    "Type,Code,Description,Confidence,Confirmed/Primary,Supporting Text",
  ];

  note.extracted_codes.forEach((c) => {
    const row = [
      "CPT",
      c.cpt_code_raw,
      `"${(c.description || "").replace(/"/g, '""')}"`,
      c.confidence !== null ? `${(c.confidence * 100).toFixed(0)}%` : "N/A",
      c.confirmed ? "Yes" : "No",
      `"${(c.supporting_text || "").replace(/"/g, '""')}"`,
    ];
    lines.push(row.join(","));
  });

  (note.extracted_diagnoses || []).forEach((d) => {
    const row = [
      "ICD-10",
      d.icd10_code_raw,
      `"${(d.description || "").replace(/"/g, '""')}"`,
      d.confidence !== null ? `${(d.confidence * 100).toFixed(0)}%` : "N/A",
      d.is_primary ? "Primary" : "Secondary",
      `"${(d.supporting_text || "").replace(/"/g, '""')}"`,
    ];
    lines.push(row.join(","));
  });

  const blob = new Blob([lines.join("\n")], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `billing-note-${note.patient_name || "unknown"}-${note.date_of_service || "undated"}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

function exportAsText(note: BillingNoteDetail) {
  const lines = [
    "===================================================",
    "               BILLING NOTE REPORT                ",
    "===================================================",
    "",
    `Patient: ${note.patient_name || "N/A"}`,
    `Date of Service: ${note.date_of_service || "N/A"}`,
    `Provider: ${note.provider_name || "N/A"}`,
    `Status: ${note.status.toUpperCase()}`,
    "",
    "---------------------------------------------------",
    "CLINICAL SUMMARY",
    "---------------------------------------------------",
    note.clinical_summary || "N/A",
    "",
    "---------------------------------------------------",
    `CPT CODES (${note.extracted_codes.length})`,
    "---------------------------------------------------",
  ];

  note.extracted_codes.forEach((c) => {
    lines.push(
      `  ${c.cpt_code_raw} - ${c.description || "N/A"} (Confidence: ${c.confidence !== null ? `${(c.confidence * 100).toFixed(0)}%` : "N/A"}, Confirmed: ${c.confirmed ? "Yes" : "No"})`
    );
  });

  if (note.extracted_diagnoses?.length) {
    lines.push(
      "",
      "---------------------------------------------------",
      `ICD-10 DIAGNOSES (${note.extracted_diagnoses.length})`,
      "---------------------------------------------------"
    );
    note.extracted_diagnoses.forEach((d) => {
      lines.push(
        `  ${d.icd10_code_raw} - ${d.description || "N/A"} (${d.is_primary ? "PRIMARY" : "Secondary"}, Confidence: ${d.confidence !== null ? `${(d.confidence * 100).toFixed(0)}%` : "N/A"})`
      );
    });
  }

  lines.push(
    "",
    "---------------------------------------------------",
    "BILLING NARRATIVE",
    "---------------------------------------------------",
    note.billing_narrative || "N/A",
    "",
    "===================================================",
    `Generated: ${new Date().toLocaleString()}`,
    "MedBill AI",
  );

  const blob = new Blob([lines.join("\n")], { type: "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `billing-note-${note.patient_name || "unknown"}-${note.date_of_service || "undated"}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function BillingNoteDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [note, setNote] = useState<BillingNoteDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const loadNote = async () => {
    try {
      const data = await getBillingNote(params.id as string);
      setNote(data);
    } catch {
      setNote(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNote();
  }, [params.id]);

  const handleStatusChange = async () => {
    if (!note) return;
    const transition = statusTransitions[note.status];
    if (!transition) return;

    try {
      await updateBillingNote(note.id, { status: transition.next } as any);
      loadNote();
    } catch (err) {
      console.error("Failed to update status:", err);
    }
  };

  const handleDelete = async () => {
    if (!note || !confirm("Are you sure you want to delete this billing note?")) return;
    try {
      await deleteBillingNote(note.id);
      router.push("/billing-notes");
    } catch (err) {
      console.error("Failed to delete:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Billing note not found.
      </div>
    );
  }

  const transition = statusTransitions[note.status];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/billing-notes">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="mr-1 h-4 w-4" />
              Back
            </Button>
          </Link>
          <div>
            <h2 className="text-2xl font-bold">
              {note.patient_name || "Unknown Patient"}
            </h2>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {note.date_of_service && (
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {note.date_of_service}
                </span>
              )}
              {note.provider_name && (
                <span className="flex items-center gap-1">
                  <User className="h-3 w-3" />
                  {note.provider_name}
                </span>
              )}
              {note.document_filename && (
                <span className="flex items-center gap-1">
                  <FileText className="h-3 w-3" />
                  {note.document_filename}
                </span>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={statusColors[note.status] || ""}>
            {note.status.toUpperCase()}
          </Badge>
          {transition && (
            <Button onClick={handleStatusChange}>{transition.label}</Button>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportAsCSV(note)}
          >
            <Download className="mr-1 h-4 w-4" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => exportAsText(note)}
          >
            <Download className="mr-1 h-4 w-4" />
            Report
          </Button>
          <Button variant="destructive" size="sm" onClick={handleDelete}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Clinical Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5 text-violet-500" />
            Clinical Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {note.clinical_summary || "No clinical summary available."}
          </p>
        </CardContent>
      </Card>

      {/* CPT Codes */}
      <div>
        <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
          <ClipboardList className="h-5 w-5 text-indigo-500" />
          Extracted CPT Codes ({note.extracted_codes.length})
        </h3>
        <CPTCodeTable
          codes={note.extracted_codes}
          noteId={note.id}
          onCodeUpdated={loadNote}
        />
      </div>

      {/* ICD-10 Diagnoses */}
      {note.extracted_diagnoses && (
        <div>
          <h3 className="mb-3 flex items-center gap-2 text-lg font-semibold">
            <Stethoscope className="h-5 w-5 text-purple-500" />
            ICD-10 Diagnoses ({note.extracted_diagnoses.length})
          </h3>
          <DiagnosisTable
            diagnoses={note.extracted_diagnoses}
            noteId={note.id}
            onDiagnosisUpdated={loadNote}
          />
        </div>
      )}

      <Separator />

      {/* Billing Narrative */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-emerald-500" />
            Billing Narrative
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="whitespace-pre-wrap text-sm leading-relaxed">
            {note.billing_narrative || "No billing narrative available."}
          </p>
        </CardContent>
      </Card>

      {/* Source PDF Viewer */}
      {note.document_id && (
        <PdfViewer
          url={getDocumentPdfUrl(note.document_id)}
          filename={note.document_filename || undefined}
        />
      )}

      {/* Metadata */}
      <div className="text-xs text-muted-foreground">
        <p>Created: {new Date(note.created_at).toLocaleString()}</p>
        <p>Last updated: {new Date(note.updated_at).toLocaleString()}</p>
      </div>
    </div>
  );
}
