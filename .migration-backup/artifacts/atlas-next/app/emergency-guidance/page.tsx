import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Emergency Guidance — Atlas",
};

export default function EmergencyGuidancePage() {
  return (
    <PlaceholderPage
      title="Emergency Guidance"
      description="What to do and who to contact in an emergency."
    />
  );
}
