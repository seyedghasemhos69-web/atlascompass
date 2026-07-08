import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Find Hospital — Atlas",
};

export default function FindHospitalPage() {
  return (
    <PlaceholderPage
      title="Find Hospital"
      description="Search and compare hospitals near you."
    />
  );
}
