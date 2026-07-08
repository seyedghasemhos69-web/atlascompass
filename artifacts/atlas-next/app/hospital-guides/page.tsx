import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Hospital Guides — Atlas",
};

export default function HospitalGuidesPage() {
  return (
    <PlaceholderPage
      title="Hospital Guides"
      description="Step-by-step guides for common hospital visits."
    />
  );
}
