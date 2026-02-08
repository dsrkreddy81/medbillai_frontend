"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ExternalLink, Maximize2, Minimize2 } from "lucide-react";

interface PdfViewerProps {
  url: string;
  filename?: string;
}

export function PdfViewer({ url, filename }: PdfViewerProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <Card className={expanded ? "fixed inset-4 z-50 flex flex-col" : ""}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <FileText className="h-4 w-4 text-red-500" />
          {filename || "Source PDF"}
        </CardTitle>
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </Button>
          <Button variant="ghost" size="sm" asChild>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="h-4 w-4" />
            </a>
          </Button>
        </div>
      </CardHeader>
      <CardContent className={expanded ? "flex-1 pb-4" : ""}>
        <iframe
          src={url}
          className={`w-full rounded border ${expanded ? "h-full" : "h-[600px]"}`}
          title="PDF Viewer"
        />
      </CardContent>
    </Card>
  );
}
