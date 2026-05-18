import { AppShell } from "@/interface/layout/app-shell";

export default function AlmoxLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
