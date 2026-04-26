import * as React from "react";

import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>): React.ReactElement {
  return (
    <input
      className={cn(
        "flex h-9 w-full rounded-md border border-dusty-denim-700 bg-white px-3 py-1 text-sm shadow-xs placeholder:text-dusty-denim focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-dusk-blue disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>): React.ReactElement {
  return (
    <textarea
      className={cn(
        "flex min-h-24 w-full rounded-md border border-dusty-denim-700 bg-white px-3 py-2 text-sm shadow-xs placeholder:text-dusty-denim focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-dusk-blue disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>): React.ReactElement {
  return (
    <label
      className={cn("text-sm font-medium text-prussian-blue", className)}
      {...props}
    />
  );
}
