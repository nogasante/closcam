import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { communityOn } from "@/lib/features";
import { ReportForm } from "@/components/report/ReportForm";

export const metadata: Metadata = {
  title: "Report",
};

export default function ReportPage() {
  if (!communityOn()) notFound();
  return (
    <Suspense>
      <ReportForm />
    </Suspense>
  );
}
