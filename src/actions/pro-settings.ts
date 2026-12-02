"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function updateDefaultHeroName(rawName: string) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) return { error: "You must be logged in." };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { isPro: true },
  });
  if (!user?.isPro) {
    return { error: "Default Hero Name is a Creator Pro perk." };
  }

  const trimmed = rawName.trim().slice(0, 24);
  await prisma.user.update({
    where: { id: userId },
    data: { defaultHeroName: trimmed || null },
  });

  revalidatePath("/billing");
  revalidatePath("/profile");
  return { ok: true, savedName: trimmed || null };
}
