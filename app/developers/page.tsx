import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { communityOn } from "@/lib/features";
import { Developers } from "@/components/developers/Developers";

export const metadata: Metadata = {
  title: "Developers",
};

export default function DevelopersPage() {
  if (!communityOn()) notFound();
  return <Developers />;
}
