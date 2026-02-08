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
  Check,
  X,
  Pencil,
  Trash2,
  Plus,
  Save,
} from "lucide-react";
import { ExtractedCode } from "@/lib/types";
import { confirmCode, updateCode, deleteCode, addCode } from "@/lib/api";

function getConfidenceBadge(confidence: number | null) {
  if (confidence === null) return <Badge variant="outline">N/A</Badge>;
  if (confidence >= 0.9)
    return <Badge className="bg-green-600 hover:bg-green-700">{(confidence * 100).toFixed(0)}%</Badge>;
  if (confidence >= 0.7)
    return <Badge className="bg-yellow-500 hover:bg-yellow-600">{(confidence * 100).toFixed(0)}%</Badge>;
  return <Badge variant="destructive">{(confidence * 100).toFixed(0)}%</Badge>;
}

interface CPTCodeTableProps {
  codes: ExtractedCode[];
  noteId: string;
  onCodeUpdated?: () => void;
}

export function CPTCodeTable({ codes, noteId, onCodeUpdated }: CPTCodeTableProps) {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ cpt_code_raw: "", description: "" });
  const [showAddForm, setShowAddForm] = useState(false);
  const [addForm, setAddForm] = useState({ cpt_code_raw: "", description: "" });

  const handleConfirm = async (codeId: string, confirmed: boolean) => {
    try {
      await confirmCode(noteId, codeId, confirmed);
      onCodeUpdated?.();
    } catch (err) {
      console.error("Failed to update code:", err);
    }
  };

  const handleEdit = (code: ExtractedCode) => {
    setEditingId(code.id);
    setEditForm({ cpt_code_raw: code.cpt_code_raw, description: code.description || "" });
  };

  const handleSaveEdit = async (codeId: string) => {
    try {
      await updateCode(noteId, codeId, editForm);
      setEditingId(null);
      onCodeUpdated?.();
    } catch (err) {
      console.error("Failed to update code:", err);
    }
  };

  const handleDelete = async (codeId: string) => {
    if (!confirm("Delete this CPT code?")) return;
    try {
      await deleteCode(noteId, codeId);
      onCodeUpdated?.();
    } catch (err) {
      console.error("Failed to delete code:", err);
    }
  };

  const handleAdd = async () => {
    if (!addForm.cpt_code_raw.trim()) return;
    try {
      await addCode(noteId, {
        cpt_code_raw: addForm.cpt_code_raw.trim(),
        description: addForm.description.trim() || undefined,
      });
      setAddForm({ cpt_code_raw: "", description: "" });
      setShowAddForm(false);
      onCodeUpdated?.();
    } catch (err) {
      console.error("Failed to add code:", err);
    }
  };

  return (
    <div className="space-y-2">
      <div className="rounded-lg border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-10"></TableHead>
              <TableHead className="w-28">CPT Code</TableHead>
              <TableHead>Description</TableHead>
              <TableHead className="w-28">Confidence</TableHead>
              <TableHead className="w-28">Status</TableHead>
              <TableHead className="w-40">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {codes.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-8 text-center text-muted-foreground">
                  No CPT codes extracted. Click &quot;Add Code&quot; to add manually.
                </TableCell>
              </TableRow>
            )}
            {codes.map((code) => (
              <Fragment key={code.id}>
                <TableRow className="cursor-pointer">
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        setExpandedRow(expandedRow === code.id ? null : code.id)
                      }
                    >
                      {expandedRow === code.id ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </Button>
                  </TableCell>
                  <TableCell className="font-mono font-bold">
                    {editingId === code.id ? (
                      <Input
                        value={editForm.cpt_code_raw}
                        onChange={(e) => setEditForm({ ...editForm, cpt_code_raw: e.target.value })}
                        className="h-8 w-24 font-mono"
                      />
                    ) : (
                      code.cpt_code_raw
                    )}
                  </TableCell>
                  <TableCell>
                    {editingId === code.id ? (
                      <Input
                        value={editForm.description}
                        onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                        className="h-8"
                      />
                    ) : (
                      code.description
                    )}
                  </TableCell>
                  <TableCell>{getConfidenceBadge(code.confidence)}</TableCell>
                  <TableCell>
                    {code.confirmed ? (
                      <Badge className="bg-green-600">Confirmed</Badge>
                    ) : (
                      <Badge variant="outline">Pending</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      {editingId === code.id ? (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-green-600 hover:text-green-700"
                            onClick={() => handleSaveEdit(code.id)}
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
                          {!code.confirmed ? (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-green-600 hover:text-green-700"
                              onClick={() => handleConfirm(code.id, true)}
                              title="Confirm"
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                          ) : (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-orange-500"
                              onClick={() => handleConfirm(code.id, false)}
                              title="Unconfirm"
                            >
                              <X className="h-4 w-4" />
                            </Button>
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(code)}
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:text-destructive"
                            onClick={() => handleDelete(code.id)}
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
                {expandedRow === code.id && (
                  <TableRow key={`${code.id}-detail`}>
                    <TableCell colSpan={6} className="bg-muted/50 px-8 py-4">
                      <div>
                        <p className="mb-1 text-sm font-semibold">
                          Supporting Clinical Text:
                        </p>
                        <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                          {code.supporting_text || "No supporting text available"}
                        </p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            ))}
            {/* Add Code inline form */}
            {showAddForm && (
              <TableRow>
                <TableCell></TableCell>
                <TableCell>
                  <Input
                    value={addForm.cpt_code_raw}
                    onChange={(e) => setAddForm({ ...addForm, cpt_code_raw: e.target.value })}
                    placeholder="e.g. 99213"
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
                <TableCell></TableCell>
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
                      onClick={() => { setShowAddForm(false); setAddForm({ cpt_code_raw: "", description: "" }); }}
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
          Add Code
        </Button>
      )}
    </div>
  );
}
