"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Trash2 } from "lucide-react";
import { deleteProductAction } from "@/actions/product.actions";
import { buttonStyles } from "@/components/ui/button";

export function ProductActions({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Delete "${name}"? Products with existing orders are deactivated instead of removed.`,
    );
    if (!confirmed) return;

    setPending(true);
    setMessage("");
    const result = await deleteProductAction(id);
    setPending(false);
    setMessage(result.message);
    setFailed(!result.success);
    if (result.success) router.refresh();
  };

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={() => void handleDelete()}
        disabled={pending}
        className={buttonStyles("danger", "sm")}
        aria-label={`Delete ${name}`}
      >
        <Trash2 size={13} />
        {pending ? "Working" : "Delete"}
      </button>
      {message && (
        <span
          role={failed ? "alert" : "status"}
          className={`max-w-[11rem] text-right text-[0.625rem] leading-3 ${failed ? "text-danger" : "text-success"}`}
        >
          {failed ? message : <><Check size={10} className="mr-1 inline" />{message}</>}
        </span>
      )}
    </div>
  );
}
