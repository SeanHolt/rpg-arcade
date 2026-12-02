"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type Props = {
  userName: string;
  isAdmin: boolean;
  onLogout: () => Promise<void>;
};

export function UserNavMenu({ userName, isAdmin, onLogout }: Props) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-800"
      >
        <span className="max-w-22.5 truncate">{userName}</span>
        <span className="text-[10px] text-zinc-400">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-48 space-y-1 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5 text-xs shadow-xl">
          <Link
            href="/dashboard"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-zinc-200 hover:bg-zinc-900"
          >
            🎮 My Games
          </Link>
          <Link
            href="/upload"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-zinc-200 hover:bg-zinc-900"
          >
            📤 Upload JSON
          </Link>
          <Link
            href="/settings"
            onClick={() => setOpen(false)}
            className="block rounded-lg px-3 py-2 text-zinc-200 hover:bg-zinc-900"
          >
            ⚙️ Settings
          </Link>
          {isAdmin && (
            <Link
              href="/admin/flags"
              onClick={() => setOpen(false)}
              className="block rounded-lg px-3 py-2 text-amber-300 hover:bg-zinc-900"
            >
              🚩 Admin Flags
            </Link>
          )}
          <div className="my-1 border-t border-zinc-800" />
          <form action={onLogout}>
            <button
              type="submit"
              className="w-full rounded-lg px-3 py-2 text-left text-red-400 hover:bg-zinc-900"
            >
              🚪 Log out
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
