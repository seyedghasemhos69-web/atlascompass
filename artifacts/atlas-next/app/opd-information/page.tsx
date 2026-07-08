import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "OPD Information — Atlas",
};

export default function OpdInformationPage() {
  return (
    <PlaceholderPage
      title="OPD Information"
      description="Learn how outpatient visits and registration work."
    />
  );
}
