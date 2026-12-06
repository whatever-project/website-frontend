"use client"

import { createContext, useContext, useEffect, type HTMLAttributes, type ReactNode } from "react"
import { LuX } from "react-icons/lu"
import "./dialog.css"

/**
 * Stand-in for the attached project's shadcn/Radix dialog (this repo has no @radix-ui/react-dialog and drafts cannot add packages).
 * Same component names, props and `data-slot` attributes, so the copied stylesheets work unchanged. Renders inline (no portal), closes on Esc / backdrop / ✕.
 */
type Ctx = { open: boolean; onOpenChange: (open: boolean) => void }
const DialogContext = createContext<Ctx>({ open: false, onOpenChange: () => {} })

export function Dialog({ open, onOpenChange, children }: { open: boolean; onOpenChange: (open: boolean) => void; children: ReactNode }) {
  return <DialogContext.Provider value={{ open, onOpenChange }}>{children}</DialogContext.Provider>
}

export function DialogContent({ className = "", children, showCloseButton = true }: { className?: string; children: ReactNode; showCloseButton?: boolean }) {
  const { open, onOpenChange } = useContext(DialogContext)
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false)
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [open, onOpenChange])
  if (!open) return null
  return (
    <>
      <div className="eg-dialog-overlay" data-slot="dialog-overlay" onClick={() => onOpenChange(false)} />
      <div role="dialog" aria-modal="true" data-slot="dialog-content" data-state="open" className={`eg-dialog-content ${className}`}>
        {children}
        {showCloseButton && (
          <button type="button" data-slot="dialog-close" className="eg-dialog-close" onClick={() => onOpenChange(false)}>
            <LuX size={16} />
            <span className="eg-sr-only">Close</span>
          </button>
        )}
      </div>
    </>
  )
}

export function DialogHeader(props: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="dialog-header" {...props} className={`eg-dialog-header ${props.className ?? ""}`} />
}
export function DialogFooter(props: HTMLAttributes<HTMLDivElement>) {
  return <div data-slot="dialog-footer" {...props} className={`eg-dialog-footer ${props.className ?? ""}`} />
}
export function DialogTitle(props: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 data-slot="dialog-title" {...props} className={`eg-dialog-title ${props.className ?? ""}`} />
}
export function DialogDescription(props: HTMLAttributes<HTMLParagraphElement>) {
  return <p data-slot="dialog-description" {...props} className={`eg-dialog-description ${props.className ?? ""}`} />
}

/** Closes the dialog it sits in (stand-in for Radix `DialogClose`). */
export function DialogClose({ children, className, ...rest }: HTMLAttributes<HTMLButtonElement> & { children?: ReactNode }) {
  const { onOpenChange } = useContext(DialogContext)
  return (
    <button type="button" data-slot="dialog-close" className={className} onClick={() => onOpenChange(false)} {...rest}>
      {children}
    </button>
  )
}
