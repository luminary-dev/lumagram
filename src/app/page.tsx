import { CoverShell } from "@/components/cover/cover-shell";
import { VariantA } from "@/components/cover/variant-a";
import { VariantB } from "@/components/cover/variant-b";
import "./cover.css";

/**
 * Lumagram cover page — port of the "Lumagram Landing v2" design export.
 * Two page directions (A "Live compiler" / B "Spec sheet") are server-rendered
 * and swapped by the floating switcher in CoverShell, which also hosts the
 * theme toggle. Variant A is the default.
 */
export default function CoverPage() {
  return <CoverShell a={<VariantA />} b={<VariantB />} />;
}
