import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { communityOn } from "@/lib/features";
import { Checker } from "@/components/check/Checker";

export const metadata: Metadata = {
  title: "Scam checker",
};

export default function CheckPage() {
  if (!communityOn()) notFound();
  return <Checker />;
}
