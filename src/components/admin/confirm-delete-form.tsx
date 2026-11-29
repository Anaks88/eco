"use client";

import type { FormEvent } from "react";

export function ConfirmDeleteForm({ action, id, label }: { action: (formData: FormData) => void | Promise<void>; id: string; label: string }) {
  function confirm(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(`Delete ${label}? This action cannot be undone.`)) event.preventDefault();
  }
  return <form action={action} onSubmit={confirm}><input type="hidden" name="id" value={id} /><button className="text-sm font-semibold text-red-700 hover:text-red-900">Delete</button></form>;
}
