import { Suspense } from "react";
import type { Metadata } from "next";
import { LogOut } from "lucide-react";
import { getProfile } from "@/lib/auth";
import { signOut } from "@/actions/auth";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { ProfileForm } from "@/components/settings/profile-form";
import { ThemePicker } from "@/components/settings/theme-picker";
import { SampleDataButton } from "@/components/sample-data-button";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Profile, currency, timezone and appearance." />
      <Suspense fallback={<PageSkeleton cards={0} panels={2} />}>
        <Settings />
      </Suspense>
    </>
  );
}

async function Settings() {
  const { supabase, profile, email } = await getProfile();
  const { count } = await supabase.from("transactions").select("id", { count: "exact", head: true });
  const canSeed = !profile.demo_seeded_at && (count ?? 0) === 0;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Your name, display currency and timezone.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm profile={profile} email={email} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Dark is the default. System follows your device.</CardDescription>
        </CardHeader>
        <CardContent>
          <ThemePicker saved={profile.theme} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sample data</CardTitle>
          <CardDescription>
            {profile.demo_seeded_at
              ? "Sample data has been loaded for this account."
              : canSeed
                ? "Fill an empty account with 90 days of realistic finance and wellness data."
                : "Sample data can only be loaded into an account with no transactions or habits."}
          </CardDescription>
        </CardHeader>
        {canSeed && (
          <CardContent>
            <SampleDataButton variant="secondary" />
          </CardContent>
        )}
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Session</CardTitle>
          <CardDescription>Signed in as {email}</CardDescription>
        </CardHeader>
        <CardContent>
          <form action={signOut}>
            <Button type="submit" variant="outline"><LogOut aria-hidden /> Sign out</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
