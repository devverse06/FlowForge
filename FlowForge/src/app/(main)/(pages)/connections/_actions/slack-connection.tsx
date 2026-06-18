"use server";

import { Option } from "@/components/ui/multiple-selector";
import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import axios from "axios";

type SlackConversation = {
  id: string;
  name: string;
  is_member?: boolean;
};

type SlackConversationsResponse = {
  ok: boolean;
  error?: string;
  channels?: SlackConversation[];
};

type SlackPostMessageResponse = {
  ok: boolean;
  error?: string;
};

export const onSlackConnect = async (
  app_id: string,
  authed_user_id: string,
  authed_user_token: string,
  slack_access_token: string,
  bot_user_id: string,
  team_id: string,
  team_name: string,
  user_id: string
): Promise<void> => {
  if (!slack_access_token) return;

  const existingSlack = await db.slack.findFirst({
    where: { userId: user_id },
    select: { id: true },
  });

  const slackRecord = existingSlack
    ? await db.slack.update({
        where: { id: existingSlack.id },
        data: {
          appId: app_id,
          authedUserId: authed_user_id,
          authedUserToken: authed_user_token,
          slackAccessToken: slack_access_token,
          botUserId: bot_user_id,
          teamId: team_id,
          teamName: team_name,
        },
        select: { id: true },
      })
    : await db.slack.create({
      data: {
        userId: user_id,
        appId: app_id,
        authedUserId: authed_user_id,
        authedUserToken: authed_user_token,
        slackAccessToken: slack_access_token,
        botUserId: bot_user_id,
        teamId: team_id,
        teamName: team_name,
      },
      select: { id: true },
    });

  await db.connections.upsert({
    where: {
      userId_type: {
        userId: user_id,
        type: "Slack",
      },
    },
    create: {
      userId: user_id,
      type: "Slack",
      slackId: slackRecord.id,
    },
    update: {
      slackId: slackRecord.id,
    },
  });
};

export const getSlackConnection = async () => {
  const user = await currentUser();
  if (user) {
    return await db.slack.findFirst({
      where: { userId: user.id },
    });
  }
  return null;
};

export async function listBotChannels(
  slackAccessToken: string
): Promise<Option[]> {
  if (!slackAccessToken) return [];

  const url = `https://slack.com/api/conversations.list?${new URLSearchParams({
    types: "public_channel,private_channel",
    limit: "200",
  })}`;

  const { data } = await axios.get<SlackConversationsResponse>(url, {
    headers: { Authorization: `Bearer ${slackAccessToken}` },
  });

  if (!data.ok) {
    throw new Error(data.error || "failed_to_list_channels");
  }

  if (!data.channels?.length) return [];

  return data.channels
    .filter((channel) => channel.is_member)
    .map((channel) => ({
      label: channel.name,
      value: channel.id,
    }));
};

const postMessageInSlackChannel = async (
  slackAccessToken: string,
  slackChannel: string,
  content: string
): Promise<{ channel: string; ok: boolean; error?: string }> => {
  try {
    const { data } = await axios.post<SlackPostMessageResponse>(
      "https://slack.com/api/chat.postMessage",
      { channel: slackChannel, text: content },
      {
        headers: {
          Authorization: `Bearer ${slackAccessToken}`,
          "Content-Type": "application/json;charset=utf-8",
        },
      }
    );

    if (!data.ok) {
      return {
        channel: slackChannel,
        ok: false,
        error: data.error || "failed_to_post_message",
      };
    }

    return {
      channel: slackChannel,
      ok: true,
    };
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "failed_to_post_message";
    return {
      channel: slackChannel,
      ok: false,
      error: message,
    };
  }
};

export const postMessageToSlack = async (
  slackAccessToken: string,
  selectedSlackChannels: Option[],
  content: string
): Promise<{ message: string }> => {
  if (!slackAccessToken) return { message: "slack is not connected" };
  if (!content) return { message: "content is empty" };
  if (!selectedSlackChannels?.length) {
    return { message: "channel not selected" };
  }

  const channelIds = Array.from(
    new Set(selectedSlackChannels.map((channel) => channel.value))
  );

  const results = await Promise.all(
    channelIds.map((channelId) =>
      postMessageInSlackChannel(slackAccessToken, channelId, content)
    )
  );

  const failures = results.filter((result) => !result.ok);
  if (failures.length > 0) {
    return {
      message: `message failed for ${failures.length} channel(s)`,
    };
  }

  return { message: "success" };
};
