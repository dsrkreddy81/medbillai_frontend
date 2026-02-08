"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { BillingNoteCard } from "@/components/billing-note-card";
import { getBillingNotes } from "@/lib/api";
import { BillingNote } from "@/lib/types";
import { Search, Loader2 } from "lucide-react";

export default function BillingNotesPage() {
  const [notes, setNotes] = useState<BillingNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");

  const loadNotes = async () => {
    setLoading(true);
    try {
      const data = await getBillingNotes({
        status: statusFilter || undefined,
        search: search || undefined,
      });
      setNotes(data);
    } catch {
      setNotes([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [statusFilter]);

  const handleSearch = () => {
    loadNotes();
  };

  const statuses = [
    { label: "All", value: "" },
    { label: "Draft", value: "draft" },
    { label: "Reviewed", value: "reviewed" },
    { label: "Finalized", value: "finalized" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Billing Notes</h2>
        <p className="text-muted-foreground">
          View and manage all generated billing notes
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by patient name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            className="pl-10"
          />
        </div>
        <Button variant="outline" onClick={handleSearch}>
          Search
        </Button>
        <div className="flex gap-1">
          {statuses.map((s) => (
            <Button
              key={s.value}
              variant={statusFilter === s.value ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(s.value)}
            >
              {s.label}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : notes.length === 0 ? (
        <div className="rounded-lg border p-12 text-center text-muted-foreground">
          <p className="text-lg font-medium">No billing notes found</p>
          <p className="mt-1">Upload a PDF to generate your first billing note.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {notes.map((note) => (
            <BillingNoteCard key={note.id} note={note} />
          ))}
        </div>
      )}
    </div>
  );
}
