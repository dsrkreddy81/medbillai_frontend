"use client";

import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, Calendar, User } from "lucide-react";
import { BillingNote } from "@/lib/types";

const statusColors: Record<string, string> = {
  draft: "bg-yellow-500 hover:bg-yellow-600",
  reviewed: "bg-blue-500 hover:bg-blue-600",
  finalized: "bg-green-600 hover:bg-green-700",
};

export function BillingNoteCard({ note }: { note: BillingNote }) {
  return (
    <Link href={`/billing-notes/${note.id}`}>
      <Card className="transition-shadow hover:shadow-md">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <FileText className="h-8 w-8 text-primary" />
              <div>
                <p className="font-semibold">
                  {note.patient_name || "Unknown Patient"}
                </p>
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
                </div>
              </div>
            </div>
            <Badge className={statusColors[note.status] || ""}>
              {note.status}
            </Badge>
          </div>
          {note.clinical_summary && (
            <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
              {note.clinical_summary}
            </p>
          )}
          <p className="mt-2 text-xs text-muted-foreground">
            Created: {new Date(note.created_at).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
