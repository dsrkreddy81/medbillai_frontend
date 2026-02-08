"use client";

import { PdfUpload } from "@/components/pdf-upload";

export default function UploadPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Upload Clinical Document</h2>
        <p className="text-muted-foreground">
          Upload a PDF to extract CPT codes and generate billing notes.
        </p>
      </div>
      <PdfUpload />
    </div>
  );
}
