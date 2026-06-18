"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import axios from "axios";

export const onDiscordConnect = async (
  channel_id: string,
  webhook_id: string,
  webhook_name: string,
  webhook_url: string,
  id: string,
  guild_name: string,
  guild_id: string
) => {
  if (!webhook_id) return;

  const existingWebhook = await db.discordWebhook.findFirst({
    where: { userId: id },
    select: { id: true },
  });

  const webhookRecord = existingWebhook
    ? await db.discordWebhook.update({
        where: { id: existingWebhook.id },
        data: {
          webhookId: webhook_id,
          channelId: channel_id,
          guildId: guild_id,
          name: webhook_name,
          url: webhook_url,
          guildName: guild_name,
        },
        select: { id: true },
      })
    : await db.discordWebhook.create({
        data: {
          userId: id,
          webhookId: webhook_id,
          channelId: channel_id,
          guildId: guild_id,
          name: webhook_name,
          url: webhook_url,
          guildName: guild_name,
        },
        select: { id: true },
      });

  await db.connections.upsert({
    where: {
      userId_type: {
        userId: id,
        type: "Discord",
      },
    },
    create: {
      userId: id,
      type: "Discord",
      discordWebhookId: webhookRecord.id,
    },
    update: {
      discordWebhookId: webhookRecord.id,
    },
  });
};

export const getDiscordConnectionUrl = async () => {
  const user = await currentUser();
  if (user) {
    const webhook = await db.discordWebhook.findFirst({
      where: {
        userId: user.id,
      },
      select: {
        url: true,
        name: true,
        guildName: true,
      },
    });

    return webhook;
  }
};

export const postContentToWebHook = async (content: string, url: string) => {
  if (content?.trim() !== "") {
    try {
      const posted = await axios.post(url, { content });
      if (posted) {
        return { message: "success" };
      }
      return { message: "failed request" };
    } catch {
      return { message: "failed request" };
    }
  }
  return { message: "string empty" };
};
