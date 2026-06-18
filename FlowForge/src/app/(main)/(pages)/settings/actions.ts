"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";

export async function removeProfileImage() {
  const authUser = await currentUser();
  if (!authUser) throw new Error("Unauthorized");

  const response = await db.user.update({
    where: {
      clerkId: authUser.id,
    },
    data: {
      profileImage: "",
    },
  });
  return response;
}

export async function uploadProfileImage(image: string) {
  const authUser = await currentUser();
  if (!authUser) throw new Error("Unauthorized");

  const response = await db.user.update({
    where: {
      clerkId: authUser.id,
    },
    data: {
      profileImage: image,
    },
  });
  return response;
}

export async function updateUserInfo(name: string) {
  const authUser = await currentUser();
  if (!authUser) throw new Error("Unauthorized");

  const updateUser = await db.user.update({
    where: {
      clerkId: authUser.id,
    },
    data: {
      name,
    },
  });
  return updateUser;
}
