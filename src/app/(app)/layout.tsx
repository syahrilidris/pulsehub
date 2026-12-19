import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Logo } from "@/components/logo";
import { MobileTabBar, Sidebar } from "@/components/shell/nav";
import { UserChip } from "@/components/shell/user-chip";
import { QuickAddLoader } from "@/components/quick-add/loader";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen lg:pl-64">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Sidebar
        footer={
          <Suspense fallback={<Skeleton className="h-10" />}>
            <UserChip />
          </Suspense>
        }
      />
      <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-background/90 px-4 backdrop-blur lg:px-8">
        <Link href="/" className="rounded-lg lg:hidden" aria-label="Bintang Finance home">
          <Logo showText={false} />
        </Link>
        <div className="flex-1" />
        <ThemeToggle />
        <Suspense
          fallback={
            <Button disabled aria-label="Quick add">
              <Plus aria-hidden /> <span className="hidden sm:inline">Quick add</span>
            </Button>
          }
        >
          <QuickAddLoader />
        </Suspense>
      </header>
      <main id="main" className="mx-auto w-full max-w-7xl px-4 pb-28 pt-6 lg:px-8 lg:pb-12">
        {children}
      </main>
      <MobileTabBar />
    </div>
  );
}
