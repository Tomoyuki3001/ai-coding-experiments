"use client";

import { useFormStatus } from "react-dom";
import type { ActionState } from "@/lib/actions/types";

export function SubmitButton({ children, className = "btn" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={pending}>
      {pending ? "…" : children}
    </button>
  );
}

export function FormMessage({ state, okText }: { state: ActionState; okText?: string }) {
  if (state?.error) return <p role="alert" className="text-sm text-red-600">{state.error}</p>;
  if (state?.ok && okText) return <p role="status" className="text-sm text-court">{okText}</p>;
  return null;
}
