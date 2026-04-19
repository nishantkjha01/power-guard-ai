import { Suspense } from "react";

import Sidebar from "@/components/Sidebar";

import ComparisonModuleClient from "./ComparisonModuleClient";

function ComparisonFallback() {
  return (
    <main className="flex-1 ml-64 p-8">
      <div className="text-sm text-muted-foreground">Loading comparison module…</div>
    </main>
  );
}

export default function ComparisonPage() {
  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <Suspense fallback={<ComparisonFallback />}>
        <ComparisonModuleClient />
      </Suspense>
    </div>
  );
}
