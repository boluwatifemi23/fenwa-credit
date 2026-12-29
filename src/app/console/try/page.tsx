import { TryAda } from "@/components/ada/TryAda";
import { PageTitle } from "@/components/console/ui";
import { activeProvider } from "@/lib/agent/providers";

export const dynamic = "force-dynamic";
export const metadata = { title: "Try Ada" };

export default function Page() {
  const p = activeProvider();
  return (
    <div className="space-y-6">
      <PageTitle title="Try Ada" sub={`Test any message without sending or saving it. Running on ${p.name === "offline" ? `offline rules${p.reason ? ` (${p.reason})` : ""}` : p.model}.`} />
      <TryAda />
    </div>
  );
}
