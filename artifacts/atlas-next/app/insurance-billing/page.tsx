import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Insurance & Billing — Atlas",
};

export default function InsuranceBillingPage() {
  return (
    <PlaceholderPage
      title="Insurance & Billing"
      description="Understand coverage, claims, and hospital billing."
    />
  );
}
