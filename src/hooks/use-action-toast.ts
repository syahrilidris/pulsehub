"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { initialActionState, type ActionResult } from "@/actions/types";

/**
 * useActionState plus a toast for each completed submission.
 * onSuccess runs once per successful submit (e.g. to close a dialog or reset a form).
 */
export function useActionToast(
  action: (prev: ActionResult, formData: FormData) => Promise<ActionResult>,
  onSuccess?: () => void,
) {
  const [state, formAction, pending] = useActionState(action, initialActionState);
  const last = useRef(state);
  const onSuccessRef = useRef(onSuccess);

  useEffect(() => {
    onSuccessRef.current = onSuccess;
  });

  useEffect(() => {
    if (state === last.current) return;
    last.current = state;
    if (state.ok) {
      if (state.message) toast.success(state.message);
      onSuccessRef.current?.();
    } else {
      toast.error(state.error);
    }
  }, [state]);

  const fieldError = (name: string) => (!state.ok ? state.fieldErrors?.[name]?.[0] : undefined);
  return { state, formAction, pending, fieldError };
}
