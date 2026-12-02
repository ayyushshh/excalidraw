"use client"

import * as React from "react"
import { Toast as ToastPrimitive } from "@base-ui/react/toast"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { XIcon, CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"

const toast = ToastPrimitive.createToastManager()

function ToastProvider({ ...props }: ToastPrimitive.Provider.Props) {
  return <ToastPrimitive.Provider {...props} />
}

function ToastPortal({ ...props }: ToastPrimitive.Portal.Props) {
  return <ToastPrimitive.Portal data-slot="toast-portal" {...props} />
}

function ToastViewport({ className, ...props }: ToastPrimitive.Viewport.Props) {
  return (
    <ToastPrimitive.Viewport
      data-slot="toast-viewport"
      className={cn(
        "pointer-events-none fixed bottom-6 right-6 z-[9999] flex max-h-screen w-full max-w-sm flex-col gap-3 outline-none sm:right-6 sm:left-auto",
        className
      )}
      {...props}
    />
  )
}

function Toast({ className, toast: toastItem, ...props }: ToastPrimitive.Root.Props & { toast?: any }) {
  const type = toastItem?.type

  let typeStyles = "border-zinc-800 bg-zinc-950/95 text-zinc-100"
  if (type === "success") {
    typeStyles = "border-emerald-500/30 bg-zinc-950/95 text-zinc-100 shadow-emerald-950/20"
  } else if (type === "error") {
    typeStyles = "border-rose-500/30 bg-zinc-950/95 text-zinc-100 shadow-rose-950/20"
  } else if (type === "warning") {
    typeStyles = "border-amber-500/30 bg-zinc-950/95 text-zinc-100 shadow-amber-950/20"
  } else if (type === "info") {
    typeStyles = "border-sky-500/30 bg-zinc-950/95 text-zinc-100 shadow-sky-950/20"
  }

  return (
    <ToastPrimitive.Root
      toast={toastItem}
      data-slot="toast"
      className={cn(
        "group/toast pointer-events-auto relative flex w-full items-center justify-between overflow-hidden rounded-2xl border p-4 shadow-2xl backdrop-blur-xl transition-all duration-300 ease-out",
        typeStyles,
        className
      )}
      {...props}
    />
  )
}

function ToastContent({ className, ...props }: ToastPrimitive.Content.Props) {
  return (
    <ToastPrimitive.Content
      data-slot="toast-content"
      className={cn(
        "flex w-full items-start gap-3.5 overflow-hidden",
        className
      )}
      {...props}
    />
  )
}

function ToastTitle({ className, ...props }: ToastPrimitive.Title.Props) {
  return (
    <ToastPrimitive.Title
      data-slot="toast-title"
      className={cn("text-sm font-semibold tracking-tight text-white", className)}
      {...props}
    />
  )
}

function ToastDescription({
  className,
  ...props
}: ToastPrimitive.Description.Props) {
  return (
    <ToastPrimitive.Description
      data-slot="toast-description"
      className={cn("text-xs text-zinc-400 leading-relaxed mt-0.5", className)}
      {...props}
    />
  )
}

function ToastAction({
  className,
  render = <Button variant="outline" size="sm" />,
  ...props
}: ToastPrimitive.Action.Props) {
  return (
    <ToastPrimitive.Action
      data-slot="toast-action"
      render={render}
      className={cn("shrink-0 border-zinc-700 bg-zinc-900 text-xs text-zinc-200 hover:bg-zinc-800", className)}
      {...props}
    />
  )
}

function ToastClose({
  className,
  children,
  render = <Button variant="ghost" size="icon-sm" />,
  ...props
}: ToastPrimitive.Close.Props) {
  return (
    <ToastPrimitive.Close
      data-slot="toast-close"
      aria-label="Close toast"
      render={render}
      className={cn(
        "shrink-0 rounded-lg p-1 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-white",
        className
      )}
      {...props}
    >
      {children ?? (
        <XIcon className="h-4 w-4" aria-hidden="true" />
      )}
    </ToastPrimitive.Close>
  )
}

function ToastIcon({ type }: { type: string | undefined }) {
  let icon: React.ReactNode = null

  if (type === "success") {
    icon = <CircleCheckIcon className="h-5 w-5 text-emerald-400" aria-hidden="true" />
  }

  if (type === "info") {
    icon = <InfoIcon className="h-5 w-5 text-sky-400" aria-hidden="true" />
  }

  if (type === "warning") {
    icon = <TriangleAlertIcon className="h-5 w-5 text-amber-400" aria-hidden="true" />
  }

  if (type === "error") {
    icon = <OctagonXIcon className="h-5 w-5 text-rose-400" aria-hidden="true" />
  }

  if (type === "loading") {
    icon = <Loader2Icon className="h-5 w-5 animate-spin text-zinc-400" aria-hidden="true" />
  }

  if (!icon) {
    return null
  }

  return (
    <span
      data-slot="toast-icon"
      className="shrink-0 pt-0.5"
    >
      {icon}
    </span>
  )
}

function ToastList() {
  const { toasts } = ToastPrimitive.useToastManager()

  return toasts.map((toastItem) => (
    <Toast key={toastItem.id} toast={toastItem}>
      <ToastContent>
        <ToastIcon type={toastItem.type} />
        <div className="flex min-w-0 flex-1 flex-col">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastAction />
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

function Toaster({
  children,
  toastManager = toast,
  ...props
}: ToastPrimitive.Provider.Props) {
  return (
    <ToastProvider toastManager={toastManager} {...props}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <ToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

const createToastManager = ToastPrimitive.createToastManager
const useToastManager = ToastPrimitive.useToastManager

export {
  Toaster,
  Toast,
  ToastAction,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  toast,
  useToastManager,
}
