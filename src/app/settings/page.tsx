import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProHeroNameCard } from "@/components/billing/ProHeroNameCard";
import { CoinBadge } from "@/components/ui/CoinBadge";

async function SettingsLoader() {
  await connection();
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      name: true,
      email: true,
      coins: true,
      isPro: true,
      defaultHeroName: true,
    },
  });

  if (!user) redirect("/login");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-6">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Account &amp; Pro Settings</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Signed in as <span className="text-zinc-200">{user.name ?? user.email}</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user.isPro ? (
            <span className="rounded-xl border border-amber-500/60 bg-amber-950/60 px-3 py-2 text-xs font-bold text-amber-300">
              👑 CREATOR PRO
            </span>
          ) : (
            <a
              href="/billing"
              className="rounded-xl bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-amber-500"
            >
              Upgrade to Pro
            </a>
          )}
          <div className="rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-xs font-bold text-amber-300">
            <CoinBadge amount={`${user.coins} Coins`} />
          </div>
        </div>
      </div>

      <ProHeroNameCard
        isPro={user.isPro}
        initialHeroName={user.defaultHeroName}
      />
    </div>
  );
}

export default function SettingsPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-zinc-900" />}>
        <SettingsLoader />
      </Suspense>
    </main>
  );
}
