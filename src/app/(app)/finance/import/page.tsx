import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import { getImportData } from "@/lib/data";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { StatementImport } from "@/components/finance/statement-import";

export const metadata: Metadata = { title: "Import statement" };

export default function ImportPage() {
  return (
    <>
      <PageHeader
        title="Import statement"
        description="Add transactions from a Maybank or Touch 'n Go card statement."
        actions={
          <Button asChild variant="outline">
            <Link href="/finance"><ArrowLeft aria-hidden /> Finance</Link>
          </Button>
        }
      />
      <Suspense fallback={<Skeleton className="h-64" />}>
        <Import />
      </Suspense>
    </>
  );
}

async function Import() {
  return <StatementImport {...await getImportData()} />;
}
