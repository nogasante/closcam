import type { Metadata } from "next";
import { Toolkit } from "@/components/toolkit/Toolkit";

export const metadata: Metadata = {
  title: "Toolkit",
};

export default function ToolkitPage() {
  return <Toolkit />;
}
