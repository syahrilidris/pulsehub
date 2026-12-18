"use client";

import { useId, useMemo } from "react";
import { Loader2 } from "lucide-react";
import { updateProfile } from "@/actions/profile";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field, errProps } from "@/components/forms/field";
import { CURRENCIES } from "@/lib/utils";

const FALLBACK_TZ = ["UTC", "Asia/Kuala_Lumpur", "Asia/Singapore", "Asia/Jakarta", "Asia/Tokyo", "Australia/Sydney", "Europe/London", "Europe/Berlin", "America/New_York", "America/Los_Angeles"];

export function ProfileForm({ profile, email }: { profile: { full_name: string | null; currency: string; timezone: string }; email: string | null }) {
  const uid = useId();
  const { formAction, pending, fieldError } = useActionToast(updateProfile);
  const zones = useMemo(() => {
    const list = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : FALLBACK_TZ;
    return list.includes(profile.timezone) ? list : [profile.timezone, ...list];
  }, [profile.timezone]);

  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field id={`${uid}-name`} label="Name" error={fieldError("fullName")}>
        <Input id={`${uid}-name`} name="fullName" defaultValue={profile.full_name ?? ""} maxLength={120} autoComplete="name" {...errProps(`${uid}-name`, fieldError("fullName"))} />
      </Field>
      <Field id={`${uid}-email`} label="Email">
        <Input id={`${uid}-email`} value={email ?? ""} readOnly disabled />
      </Field>
      <Field id={`${uid}-currency`} label="Currency">
        <NativeSelect id={`${uid}-currency`} name="currency" defaultValue={profile.currency}>
          {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </NativeSelect>
      </Field>
      <Field id={`${uid}-tz`} label="Timezone" error={fieldError("timezone")} hint="Used to decide what “today” means for habits and check-ins.">
        <NativeSelect id={`${uid}-tz`} name="timezone" defaultValue={profile.timezone}>
          {zones.map((z) => <option key={z} value={z}>{z.replaceAll("_", " ")}</option>)}
        </NativeSelect>
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending}>
          {pending && <Loader2 className="animate-spin" aria-hidden />} Save profile
        </Button>
      </div>
    </form>
  );
}
