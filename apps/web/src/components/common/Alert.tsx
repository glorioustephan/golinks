import type { ReactNode, ReactElement } from "react";
import { useEffect, useState } from "react";
import {
  ExclamationTriangleIcon,
  XCircleIcon,
  CheckCircleIcon,
  InformationCircleIcon,
  XMarkIcon,
} from "@heroicons/react/20/solid";

type AlertType = "success" | "warning" | "error" | "info";

interface BaseProps {
  className?: string;
}

export interface AlertProps extends BaseProps {
  type: AlertType;
  title?: string;
  description?: string;
  children?: ReactNode; // Overrides description when provided
  dismissible?: boolean;
  onDismiss?: () => void;
}

interface ToneStyles {
  container: string;
  outline?: string;
  title: string;
  text: string;
  icon: string;
  closeBtn: string;
}

const toneStyles: Record<AlertType, ToneStyles> = {
  success: {
    container: "bg-green-50 dark:bg-green-500/10",
    outline: "dark:outline dark:outline-green-500/20",
    title: "text-green-800 dark:text-green-300",
    text: "text-green-700 dark:text-green-300/80",
    icon: "text-green-400",
    closeBtn:
      "bg-green-50 text-green-500 hover:bg-green-100 dark:bg-transparent dark:text-green-400 dark:hover:bg-green-500/10 dark:focus-visible:ring-green-500 dark:focus-visible:ring-offset-1 dark:focus-visible:ring-offset-green-900",
  },
  warning: {
    container: "bg-yellow-50 dark:bg-yellow-500/10",
    outline: "dark:outline dark:outline-yellow-500/15",
    title: "text-yellow-800 dark:text-yellow-100",
    text: "text-yellow-700 dark:text-yellow-100/80",
    icon: "text-yellow-400 dark:text-yellow-300",
    closeBtn:
      "bg-yellow-50 text-yellow-600 hover:bg-yellow-100 dark:bg-transparent dark:text-yellow-300/90 dark:hover:bg-yellow-500/10 dark:focus-visible:ring-yellow-500 dark:focus-visible:ring-offset-1 dark:focus-visible:ring-offset-yellow-900",
  },
  error: {
    container: "bg-red-50 dark:bg-red-500/15",
    outline: "dark:outline dark:outline-red-500/25",
    title: "text-red-800 dark:text-red-200",
    text: "text-red-700 dark:text-red-200/80",
    icon: "text-red-400",
    closeBtn:
      "bg-red-50 text-red-500 hover:bg-red-100 dark:bg-transparent dark:text-red-400 dark:hover:bg-red-500/10 dark:focus-visible:ring-red-500 dark:focus-visible:ring-offset-1 dark:focus-visible:ring-offset-red-900",
  },
  info: {
    container: "bg-blue-50 dark:bg-blue-500/10",
    outline: "dark:outline dark:outline-blue-500/20",
    title: "text-blue-800 dark:text-blue-300",
    text: "text-blue-700 dark:text-blue-300/80",
    icon: "text-blue-400",
    closeBtn:
      "bg-blue-50 text-blue-500 hover:bg-blue-100 dark:bg-transparent dark:text-blue-400 dark:hover:bg-blue-500/10 dark:focus-visible:ring-blue-500 dark:focus-visible:ring-offset-1 dark:focus-visible:ring-offset-blue-900",
  },
};

const typeIcon: Record<
  AlertType,
  (props: { className?: string; "aria-hidden"?: boolean }) => ReactElement
> = {
  success: (p) => <CheckCircleIcon {...p} />,
  warning: (p) => <ExclamationTriangleIcon {...p} />,
  error: (p) => <XCircleIcon {...p} />,
  info: (p) => <InformationCircleIcon {...p} />,
};

// Composable primitives
export function AlertRoot({
  type,
  className,
  children,
}: {
  type: AlertType;
  className?: string;
  children: ReactNode;
}) {
  const t = toneStyles[type];
  return (
    <div
      className={["rounded-md p-4", t.container, t.outline, className]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="flex">{children}</div>
    </div>
  );
}

export function AlertIcon({ type }: { type: AlertType }) {
  const Icon = typeIcon[type];
  const t = toneStyles[type];
  return (
    <div className="shrink-0">
      <Icon aria-hidden className={["size-5", t.icon].join(" ")} />
    </div>
  );
}

export function AlertBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={["ml-3", className].filter(Boolean).join(" ")}>
      {children}
    </div>
  );
}

export function AlertTitle({
  children,
  type,
}: {
  children: ReactNode;
  type: AlertType;
}) {
  const t = toneStyles[type];
  return (
    <h3 className={["text-sm font-medium", t.title].join(" ")}>{children}</h3>
  );
}

export function AlertDescription({
  children,
  type,
}: {
  children: ReactNode;
  type: AlertType;
}) {
  const t = toneStyles[type];
  return <div className={["mt-2 text-sm", t.text].join(" ")}>{children}</div>;
}

export function AlertDismiss({
  type,
  onDismiss,
}: {
  type: AlertType;
  onDismiss?: () => void;
}) {
  const t = toneStyles[type];
  return (
    <div className="ml-auto pl-3">
      <div className="-mx-1.5 -my-1.5">
        <button
          type="button"
          onClick={onDismiss}
          className={[
            "inline-flex rounded-md p-1.5 focus-visible:ring-2 focus-visible:outline-hidden focus-visible:ring-offset-2",
            t.closeBtn,
          ].join(" ")}
        >
          <span className="sr-only">Dismiss</span>
          <XMarkIcon aria-hidden className="size-5" />
        </button>
      </div>
    </div>
  );
}

// Convenience composite component
export function Alert({
  type,
  title,
  description,
  children,
  dismissible,
  onDismiss,
  className,
}: AlertProps) {
  // Simple mount/unmount animation using Tailwind utilities
  const [phase, setPhase] = useState<"enter" | "idle" | "leave">("enter");
  useEffect(() => {
    const id = requestAnimationFrame(() => setPhase("idle"));
    return () => cancelAnimationFrame(id);
  }, []);

  const base =
    "transition-all duration-400 ease-out will-change-[opacity,transform] motion-reduce:transition-none motion-reduce:transform-none";
  const enter = "opacity-0 -translate-y-1";
  const idle = "opacity-100 translate-y-0";
  const leave = "opacity-0 -translate-y-1";
  const animClass = [
    base,
    phase === "enter" ? enter : phase === "leave" ? leave : idle,
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const handleDismiss = () => {
    if (!onDismiss) return;
    setPhase("leave");
    // allow the exit animation to complete
    setTimeout(() => onDismiss?.(), 400);
  };

  return (
    <AlertRoot type={type} className={animClass}>
      <AlertIcon type={type} />
      <AlertBody>
        {title ? <AlertTitle type={type}>{title}</AlertTitle> : null}
        {children ? (
          <AlertDescription type={type}>{children}</AlertDescription>
        ) : description ? (
          <AlertDescription type={type}>{description}</AlertDescription>
        ) : null}
      </AlertBody>
      {dismissible ? (
        <AlertDismiss type={type} onDismiss={handleDismiss} />
      ) : null}
    </AlertRoot>
  );
}

// Pre-composed variants
export function SuccessAlert(props: Omit<AlertProps, "type">) {
  return <Alert type="success" {...props} />;
}

export function WarningAlert(props: Omit<AlertProps, "type">) {
  return <Alert type="warning" {...props} />;
}

export function ErrorAlert(props: Omit<AlertProps, "type">) {
  return <Alert type="error" {...props} />;
}

export function InfoAlert(props: Omit<AlertProps, "type">) {
  return <Alert type="info" {...props} />;
}
