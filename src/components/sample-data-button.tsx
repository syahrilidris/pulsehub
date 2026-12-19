"use client";

import { useTransition } from "react";
import { Database, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { loadSampleData } from "@/actions/profile";
import { Button, type ButtonProps } from "@/components/ui/button";

export function SampleDataButton({ variant = "default", ...props }: Omit<ButtonProps, "onClick">) {
  const [pending, start] = useTransition();
  return (
    <Button
      variant={variant}
      disabled={pending}
      onClick={() =>
        start(async () => {
          const res = await loadSampleData();
          if (res.ok) toast.success(res.message ?? "Sample data loaded");
          else toast.error(res.error);
        })
      }
      {...props}
    >
      {pending ? <Loader2 className="animate-spin" aria-hidden /> : <Database aria-hidden />}
      Load 90 days of sample data
    </Button>
  );
}
