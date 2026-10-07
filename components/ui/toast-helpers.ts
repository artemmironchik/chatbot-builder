import { toasts } from "~/ui/toast";

type ToastType = "success" | "error" | "info" | "warning" | "loading";

type ToastOptions = {
  description?: string;
  duration?: number;
  id?: string;
};

function addToast(
  type: ToastType | undefined,
  title: string,
  opts?: ToastOptions
): string {
  return toasts.add({
    description: opts?.description,
    id: opts?.id,
    timeout: opts?.duration,
    title,
    type,
  });
}

type ToastFn = ((message: string, opts?: ToastOptions) => string) & {
  success: (message: string, opts?: ToastOptions) => string;
  error: (message: string, opts?: ToastOptions) => string;
  info: (message: string, opts?: ToastOptions) => string;
  warning: (message: string, opts?: ToastOptions) => string;
  loading: (message: string, opts?: ToastOptions) => string;
  dismiss: (id?: string) => void;
};

export const toast: ToastFn = Object.assign(
  (message: string, opts?: ToastOptions) => addToast(undefined, message, opts),
  {
    dismiss: (id?: string) => toasts.close(id),
    error: (m: string, o?: ToastOptions) => addToast("error", m, o),
    info: (m: string, o?: ToastOptions) => addToast("info", m, o),
    loading: (m: string, o?: ToastOptions) => addToast("loading", m, o),
    success: (m: string, o?: ToastOptions) => addToast("success", m, o),
    warning: (m: string, o?: ToastOptions) => addToast("warning", m, o),
  }
);
