"use client";

import { Fragment, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  ChevronDown,
  ChevronUp,
  Star,
  Pencil,
  Trash2,
  Plus,
  Save,
  X,
} from "lucide-react";
import { ExtractedDiagnosis } from "@/lib/types";
import { updateDiagnosis, deleteDiagnosis, addDiagnosis } from "@/lib/api";

function getConfidenceBadge(confidence: number | null) {
  if (confidence === null) return <Badge variant="outline">N/A</Badge>;
  if (confidence >= 0.9)
    return <Badge className="bg-green-600 hover:bg-green-700">{(confidence * 100).toFixed(0)}%</Badge>;
  if (confidence >= 0.7)
    return <Badge className="bg-yellow-500 hover:bg-yellow-600">{(confidence * 100).toFixed(0)}%</Badge>;
  return <Badge variant="destructive">{(confidence * 100).toFixed(0)}%</Badge>;
}

interface DiagnosisTableProps {
  diagnoses: ExtractedDiagnosis[];
  noteId: string;
  onDiagnosisUpdated?: () => void;
}

export function DiagnosisTable({ diagnoses, noteId, onDiagnosisUpdated }: DiagnosisTableProps) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ icd10_code_raw: "", description: "", is_primary: false });
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ icd10_code_raw: "", description: "", is_primary: false });

  const handleEdit = (diag: ExtractedDiagnosis) => {
    setEditingId(diag.id);
    setEditForm({
      icd10_code_raw: diag.icd10_code_raw,
      description: diag.description || "",
      is_primary: diag.is_primary,
    });
  };

  const handleSaveEdit = async (diagId: string) => {
    try {
      await updateDiagnosis(noteId, diagId, editForm);
      setEditingId(null);
      onDiagnosisUpdated?.();
    } catch (err) {
      console.error("Failed to update diagnosis:", err);
    }
  };

  const handleDelete = async (diagId: string) => {
    if (!confirm("Delete this ICD-10 diagnosis?")) return;
    try {
      await deleteDiagnosis(noteId, diagId);
      onDiagnosisUpdated?.();
    } catch (err) {
      console.error("Failed to delete diagnosis:", err);
    }
  };

  const handleAdd = async () => {
    if (!addForm.icd10_code_raw.trim()) return;
    try {
      await addDiagnosis(noteId, {
        icd10_code_raw: addForm.icd10_code_raw.trim(),
        description: addForm.description.trim() || undefined,
        is_primary: addForm.is_primary,
      });
      setAddForm({ icd10_code_raw: "", description: "", is_primary: false });
      setShowAddForm(false);
      onDiagnosisUpdated?.();
    } catch (err) {
      console.error("Failed to add diagnosis:", err);
    }
  };

  // Sort: primary first
  const sorted = [...diagnoses].sort((a, b) => (b.is_primary ? 1 : 0) - (a.is_primary ? 1 : 0));

  return (
    <div className="space-y-2">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead className="w-28">ICD-10</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-28">Confidence</TableHead>
              <TableHead className="w-28">Role</TableHead>
              <TableHead className="w-40">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {diagnoses.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No ICD-10 diagnoses extracted. Click &quot;Add Diagnosis&quot; to add manually.
                </TableCell>
              </TableRow>
            )}
            {sorted.map((diag) => (
              <Fragment key={diag.id}>
                <TableRow className="cursor-pointer">
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedRow(expandedRow === diag.id ? null : diag.id)
                      }
                    >
                      {expandedRow === diag.id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell className="font-mono font-bold">
                    {editingId === diag.id ? (
                      <Input
                        value={editForm.icd10_code_raw}
                        onChange={(e) => setEditForm({ ...editForm, icd10_code_raw: e.target.value })}
                        className="h-8 w-24 font-mono"
                      />
                    ) : (
                      diag.icd10_code_raw
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === diag.id ? (
                      <Input
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        className="h-8"
                      />
                    ) : (
                      diag.description
                    )}
                  </TableCell>
                  <TableCell>{getConfidenceBadge(diag.confidence)}</TableCell>
                  <TableCell>
                    {editingId === diag.id ? (
                      <Button
                        variant={editForm.is_primary ? "default" : "outline"}
                        size="sm"
                        className={editForm.is_primary ? "bg-purple-600 hover:bg-purple-700" : ""}
                        onClick={() => setEditForm({ ...editForm, is_primary: !editForm.is_primary })}
                      >
                        <Star className="mr-1 h-3 w-3" />
                        {editForm.is_primary ? "Primary" : "Secondary"}
                      </Button>
                    ) : diag.is_primary ? (
                      <Badge className="bg-purple-600 hover:bg-purple-700">
                        <Star className="mr-1 h-3 w-3" />
                        Primary
                      </Badge>
                    ) : (
                      <Badge variant="outline">Secondary</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {editingId === diag.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => handleSaveEdit(diag.id)}
                          >
                            <Save className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingId(null)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(diag)}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(diag.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
                {expandedRow === diag.id && (
                  <TableRow>
                    <TableCell colSpan={6} className="bg-muted/50 px-8 py-4">
                      <div>
                        <p className="mb-1 text-sm font-semibold">
                          Supporting Clinical Text:
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                          {diag.supporting_text || "No supporting text available"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
            {/* Add Diagnosis inline form */}
            {showAddForm && (
              <TableRow>
                <TableCell></TableCell>
                <TableCell>
                  <Input
                    value={addForm.icd10_code_raw}
                    onChange={(e) => setAddForm({ ...addForm, icd10_code_raw: e.target.value })}
                    placeholder="e.g. G40.909"
                    className="h-8 w-24 font-mono"
                  />
                </TableCell>
                <TableCell>
                  <Input
                    value={addForm.description}
                    onChange={(e) => setAddForm({ ...addForm, description: e.target.value })}
                    placeholder="Description"
                    className="h-8"
                  />
                </TableCell>
                <TableCell></TableCell>
                <TableCell>
                  <Button
                    variant={addForm.is_primary ? "default" : "outline"}
                    size="sm"
                    className={addForm.is_primary ? "bg-purple-600 hover:bg-purple-700" : ""}
                    onClick={() => setAddForm({ ...addForm, is_primary: !addForm.is_primary })}
                  >
                    <Star className="mr-1 h-3 w-3" />
                    {addForm.is_primary ? "Primary" : "Secondary"}
                  </Button>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-green-600 hover:text-green-700"
                      onClick={handleAdd}
                    >
                      <Save className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => { setShowAddForm(false); setAddForm({ icd10_code_raw: "", description: "", is_primary: false }); }}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {!showAddForm && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowAddForm(true)}
        >
          <Plus className="mr-1 h-4 w-4" />
          Add Diagnosis
        </Button>
      )}
    </div>
  );
}
