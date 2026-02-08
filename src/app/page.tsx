"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  Clock,
  CheckCircle2,
  Upload,
  Brain,
  ArrowRight,
} from "lucide-react";
import { getDashboardStats } from "@/lib/api";
import { DashboardStats } from "@/lib/types";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboardStats()
      .then(setStats)
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const statCards = [
    {
      title: "Total Documents",
      value: stats?.total_documents ?? 0,
      icon: Upload,
      gradient: "from-blue-500 to-cyan-400",
    },
    {
      title: "Billing Notes",
      value: stats?.total_notes ?? 0,
      icon: FileText,
      gradient: "from-violet-500 to-indigo-500",
    },
    {
      title: "Pending Review",
      value: stats?.draft ?? 0,
      icon: Clock,
      gradient: "from-amber-500 to-orange-400",
    },
    {
      title: "Finalized",
      value: stats?.finalized ?? 0,
      icon: CheckCircle2,
      gradient: "from-emerald-500 to-green-400",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 via-indigo-600 to-purple-700 p-8 text-white shadow-lg">
        <div className="absolute right-0 top-0 -mt-4 -mr-4 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute bottom-0 left-1/2 -mb-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <div className="relative flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">
              Welcome to MedBill AI
            </h2>
            <p className="mt-2 max-w-lg text-violet-100">
              AI-powered billing notes and CPT/ICD-10 code extraction.
              Upload clinical PDFs and let AI handle the coding.
            </p>
            <Link href="/upload">
              <Button
                size="lg"
                className="mt-4 bg-white text-violet-700 hover:bg-violet-50"
              >
                <Upload className="mr-2 h-4 w-4" />
                Upload PDF
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
          <Brain className="hidden h-24 w-24 text-white/20 lg:block" />
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => (
          <Card
            key={card.title}
            className="overflow-hidden transition-shadow hover:shadow-md"
          >
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br ${card.gradient} shadow-sm`}
              >
                <card.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {loading ? (
                  <span className="inline-block h-9 w-12 animate-pulse rounded bg-muted" />
                ) : (
                  card.value
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
