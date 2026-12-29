import type { Metadata } from "next";
import { ConsoleShell } from "@/components/console/ConsoleShell";

export const metadata: Metadata = { title: { default: "Ops console", template: "%s · Fenwa ops console" }, robots: { index: false } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ConsoleShell>{children}</ConsoleShell>;
}
