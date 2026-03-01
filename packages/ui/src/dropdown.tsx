"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface DropdownContextValue {
  open: boolean;
  setOpen: (v: boolean) => void;
}

const DropdownContext = createContext<DropdownContextValue | null>(null);

export function Dropdown({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <DropdownContext.Provider value={{ open, setOpen }}>
      <div className={`relative inline-block text-left ${className}`}>
        {children}
      </div>
    </DropdownContext.Provider>
  );
}

export function DropdownTrigger({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const ctx = useContext(DropdownContext);
  if (!ctx) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => ctx.setOpen(!ctx.open)}
      aria-expanded={ctx.open}
    >
      {children}
    </button>
  );
}

export function DropdownContent({
  children,
  className = "",
  align = "left",
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right";
}) {
  const ctx = useContext(DropdownContext);
  const close = useCallback(() => ctx?.setOpen(false), [ctx]);
  if (!ctx?.open) return null;
  return (
    <>
      <div
        className="fixed inset-0 z-40"
        aria-hidden
        onClick={close}
      />
      <div
        className={`absolute z-50 mt-2 min-w-[12rem] overflow-hidden rounded-md border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-800 dark:bg-slate-950 ${align === "right" ? "right-0" : "left-0"} ${className}`}
        role="menu"
      >
        {children}
      </div>
    </>
  );
}

export function DropdownItem({
  children,
  onClick,
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
}) {
  const ctx = useContext(DropdownContext);
  const handleClick = () => {
    onClick?.();
    ctx?.setOpen(false);
  };
  return (
    <button
      type="button"
      role="menuitem"
      className={`relative flex w-full cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none hover:bg-slate-100 dark:hover:bg-slate-800 ${className}`}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
