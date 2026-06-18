import React from "react";
import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

// redirect user to their first workflow editor
export default async function Page() {
  const user = await currentUser();

  //if no authenticated user, send them to the app root
  if (!user) {
    redirect("/");
  }

  await db.user.upsert({
    where: { clerkId: user.id },
    update: {},
    create: {
      clerkId: user.id,
      email: user.emailAddresses[0]?.emailAddress || `${user.id}@zynk.local`,
      name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || null,
      profileImage: user.imageUrl || null,
    },
  });

  //  find the user's first workflow (fallback: arbitrary first matching workflow)
  const existing = await db.workflows.findFirst({
    where: { userId: user!.id },
    select: { id: true },
  });

  if (existing) {
    redirect(`/workflows/editor/${existing.id}`);
  }

  // no workflows found->> create a default one and redirect to it
  const created = await db.workflows.create({
    data: {
      userId: user!.id,
      name: "untitled workflow",
      description: "Auto-created workflow",
    },
    select: { id: true },
  });

  redirect(`/workflows/editor/${created.id}`);
}
