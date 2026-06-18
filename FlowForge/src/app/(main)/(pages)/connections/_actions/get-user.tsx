"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

export const getUserData = async (id: string) => {
  const user_info = await db.user.findUnique({
    where: {
      clerkId: id,
    },
    include: {
      connections: true,
    },
  });

  return user_info;
};

export const ensureUserExists = async (clerkId: string) => {
  const user = await currentUser();
  if (!user) return null;

  // check if user exists in database
  let dbUser = await db.user.findUnique({
    where: { clerkId },
  });

  //  uifser doesnt exist, create them
  if (!dbUser) {
    dbUser = await db.user.create({
      data: {
        clerkId,
        email: user.emailAddresses[0]?.emailAddress || "",
        name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || null,
        profileImage: user.imageUrl || null,
      },
    });
  }

  return dbUser;
};
