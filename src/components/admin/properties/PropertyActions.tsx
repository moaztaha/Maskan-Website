"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Dialog } from "radix-ui";
import { motion } from "motion/react";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteProperty } from "@/server/actions/properties";
import { DeleteConfirmationDialog } from "../shared/DeleteConfirmationDialog";

export function PropertyActions({ propertyId, title, mobile = false }: {
  propertyId: string;
  title: string;
  mobile?: boolean;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [isDeleting, startDeleting] = useTransition();

  function confirmDelete() {
    if (isDeleting) return;
    const toastId = toast.loading("Deleting property…");
    startDeleting(async () => {
      try {
        const result = await deleteProperty(propertyId);
        if (!result.ok) {
          toast.error(result.error, { id: toastId });
          return;
        }
        toast.success(
          result.imageCleanupFailed
            ? "Property deleted. Some stored images could not be removed."
            : "Property deleted successfully.",
          { id: toastId },
        );
        setIsOpen(false);
        router.refresh();
      } catch {
        toast.error("Unable to delete this property. Please try again.", { id: toastId });
      }
    });
  }

  return (
    <>
      <div className={mobile ? "grid grid-cols-2 gap-2" : "flex items-center justify-end gap-2"}>
        <Link
          href={`/admin/properties/new?edit=${propertyId}`}
          className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2 font-semibold text-text-secondary hover:border-primary/30 hover:bg-primary-soft hover:text-primary ${mobile ? "text-sm" : "text-xs"}`}
        >
          <Pencil size={14} aria-hidden="true" />Update
        </Link>
        <motion.button
          type="button"
          onClick={() => setIsOpen(true)}
          className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-danger/30 px-3 py-2 font-semibold text-danger transition-colors hover:bg-danger/10 ${mobile ? "text-sm" : "text-xs"}`}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          transition={{ duration: 0.14 }}
        >
          <Trash2 size={14} aria-hidden="true" />Delete
        </motion.button>
      </div>

<DeleteConfirmationDialog
  open={isOpen}
  title="Delete property?"
  description={
    <>
      Delete <strong className="text-text-primary">{title}</strong>?
      This removes its listing and stored photos.
      Properties with customer inquiries must be retained.
    </>
  }
  onClose={() => setIsOpen(false)}
  onConfirm={confirmDelete}
  isDeleting={isDeleting}
  confirmLabel="Delete property"
/>
    </>
  );
}

