

"use client";

import { Dialog } from "radix-ui";
import { AlertTriangle } from "lucide-react";
import { motion } from "motion/react";
import type { ReactNode } from "react";

type DeleteConfirmationDialogProps = {
  open: boolean;
  title: string;
  description: ReactNode;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting?: boolean;
  confirmLabel?: string;
};

export function DeleteConfirmationDialog({
  open,
  title,
  description,
  onClose,
  onConfirm,
  isDeleting = false,
  confirmLabel = "Delete",
}: DeleteConfirmationDialogProps) {
  return (
    <Dialog.Root
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen && !isDeleting) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay asChild>
          <motion.div
            className="fixed inset-0 z-[70] bg-slate-950/50 backdrop-blur-[2px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.18 }}
          />
        </Dialog.Overlay>

        <Dialog.Content asChild>
          <motion.div
            className="fixed left-1/2 top-1/2 z-[70] w-[calc(100%-32px)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-bg-surface p-6 text-text-primary shadow-xl focus:outline-none"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <div className="mb-4 flex size-11 items-center justify-center rounded-full bg-danger/10 text-danger">
              <AlertTriangle size={20} aria-hidden="true" />
            </div>

            <Dialog.Title className="text-lg font-semibold">
              {title}
            </Dialog.Title>

            <Dialog.Description asChild>
              <div className="mt-2 text-sm leading-6 text-text-secondary">
                {description}
              </div>
            </Dialog.Description>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isDeleting}
                className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-text-secondary hover:bg-bg-subtle disabled:opacity-50"
              >
                Cancel
              </button>

              <motion.button
                type="button"
                onClick={onConfirm}
                disabled={isDeleting}
                className="rounded-lg bg-danger px-4 py-2 text-sm font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
                whileHover={{ y: isDeleting ? 0 : -1 }}
                whileTap={{ scale: isDeleting ? 1 : 0.98 }}
              >
                {isDeleting ? "Deleting…" : confirmLabel}
              </motion.button>
            </div>
          </motion.div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

