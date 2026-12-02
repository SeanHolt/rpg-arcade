import Link from "next/link";
import { auth } from "@/auth";
import { logoutUser } from "@/actions/auth";
import { connection } from "next/server";
import { checkUserIsAdmin } from "@/actions/flags";
import { getFeatureFlags } from "@/lib/feature-flags";
import { CoinBadge } from "@/components/ui/CoinBadge";
import { UserNavMenu } from "@/components/UserNavMenu";

export async function Navbar() {
    await connection();
    const session = await auth();
    const flags = await getFeatureFlags();
    const isAdmin = await checkUserIsAdmin(session?.user?.id, session?.user?.email);

    return (
        <header className="border-b border-zinc-800 bg-zinc-950 text-zinc-100">
            <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5">
                <Link
                    href="/"
                    className="shrink-0 whitespace-nowrap text-base font-bold tracking-tight text-emerald-400"
                >
                    ⚔️ JSON RPG Arcade
                </Link>

                <div className="flex items-center gap-3 overflow-x-auto text-xs sm:gap-4 sm:text-sm">
                    <Link href="/" className="whitespace-nowrap text-zinc-300 hover:text-white">
                        Browse
                    </Link>
                    {flags.endless_mode === true && (
                        <Link
                            href="/endless"
                            className="whitespace-nowrap font-medium text-amber-400 hover:text-amber-300"
                        >
                            ♾️ Endless
                        </Link>
                    )}
                    <Link href="/daily" className="whitespace-nowrap text-cyan-300 hover:text-cyan-200">
                        📅 Daily
                    </Link>
                    {flags.leaderboards_enabled === true && (
                        <Link
                            href="/leaderboard"
                            className="whitespace-nowrap text-amber-200 hover:text-amber-100"
                        >
                            🏆 Ranks
                        </Link>
                    )}
                    {flags.marketplace === true && (
                        <Link href="/marketplace" className="whitespace-nowrap text-zinc-300 hover:text-white">
                            🎨 Store
                        </Link>
                    )}
                    {flags.billing_enabled && (
                        <Link
                            href="/billing"
                            className="whitespace-nowrap text-amber-300 hover:text-amber-200"
                        >
                            <CoinBadge amount="Coins / Pro" />
                        </Link>
                    )}
                </div>

                <div className="flex shrink-0 items-center gap-2.5">
                    {session?.user ? (
                        <>
                            <Link
                                href="/studio"
                                className="whitespace-nowrap rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
                            >
                                + Studio
                            </Link>
                            <UserNavMenu
                                userName={session.user.name ?? "Account"}
                                isAdmin={isAdmin}
                                onLogout={logoutUser}
                            />
                        </>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="whitespace-nowrap text-xs text-zinc-300 hover:text-white"
                            >
                                Log in
                            </Link>
                            <Link
                                href="/register"
                                className="whitespace-nowrap rounded-lg border border-zinc-700 px-3 py-1.5 text-xs hover:bg-zinc-800"
                            >
                                Sign up
                            </Link>
                        </>
                    )}
                </div>
            </nav>
        </header>
    );
}
