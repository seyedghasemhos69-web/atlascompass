import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Understand Medical Reports — Atlas",
};

export default function UnderstandMedicalReportsPage() {
  return (
    <PlaceholderPage
      title="Understand Medical Reports"
      description="Plain-language explanations of common test reports."
    />
  );
}
