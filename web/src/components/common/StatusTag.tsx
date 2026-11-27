import { statusTone } from "@/lib/format";

export function StatusTag({ label }: { label: string }) {
  return <span className={`tag tag-${statusTone(label)}`}>{label}</span>;
}
