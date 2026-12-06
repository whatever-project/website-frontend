"use client";

import type { ReactNode } from "react";
import { LuX as X } from "react-icons/lu";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "../../_observatory/dialog";

export function WorldDialog({ open, onOpenChange, title, eyebrow, children, wide = false }: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  eyebrow?: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className={`world-dialog ${wide ? "world-dialog-wide" : ""}`}>
        <DialogHeader className="world-dialog-heading">
          {eyebrow && <span className="dialog-eyebrow">{eyebrow}</span>}
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className="sr-only">หน้าต่างรายละเอียดของจัตุรัสเอเธอร์เวิล</DialogDescription>
        </DialogHeader>
        <DialogClose className="dialog-close" aria-label="ปิดหน้าต่าง"><X size={20} /></DialogClose>
        <div className="world-dialog-body">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
