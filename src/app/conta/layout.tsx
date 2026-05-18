import { AppShell } from "@/interface/layout/app-shell";

export default function ContaLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
