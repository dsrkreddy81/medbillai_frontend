"use client";

import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/theme-toggle";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/upload": "Upload PDF",
  "/billing-notes": "Billing Notes",
};

export function Header() {
  const pathname = usePathname();
  const title =
    pageTitles[pathname] ||
    (pathname.startsWith("/billing-notes/") ? "Billing Note Detail" : "MedBill AI");

  return (
    <header className="flex h-16 items-center justify-between border-b px-6">
      <h1 className="text-2xl font-semibold">{title}</h1>
      <ThemeToggle />
    </header>
  );
}
