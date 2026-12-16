import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Styleguide } from "./Styleguide";

export const metadata: Metadata = { title: "Gramzi styleguide" };

/** A reference sheet for checking the theme. Only exists while developing. */
export default function StyleguidePage() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <Styleguide />;
}
