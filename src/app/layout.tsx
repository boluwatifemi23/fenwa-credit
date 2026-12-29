import type { Metadata, Viewport } from "next";
import "@fontsource-variable/bricolage-grotesque";
import "@fontsource-variable/geist";
import "./globals.css";
import { Providers } from "@/components/Providers";

export const metadata: Metadata = {
  title: { default: "Fenwa Credit · Working capital for Lagos businesses", template: "%s · Fenwa Credit" },
  description: "A demo AI operations agent for a small-business lender: website, WhatsApp and email in one inbox, safe replies, officer approvals and Zoho CRM sync through Make.",
};
export const viewport: Viewport = { themeColor: "#13224d", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <body className="min-h-dvh" suppressHydrationWarning>
        <a href="#main" className="sr-only z-[100] rounded-xl bg-marigold-400 px-4 py-3 font-semibold text-navy-950 focus:not-sr-only focus:fixed focus:left-3 focus:top-3">Skip to main content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
