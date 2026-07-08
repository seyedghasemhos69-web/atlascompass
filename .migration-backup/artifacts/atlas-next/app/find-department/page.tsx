import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Find the Right Department — Atlas",
};

export default function FindDepartmentPage() {
  return (
    <PlaceholderPage
      title="Find the Right Department"
      description="Figure out which hospital department to visit."
    />
  );
}
