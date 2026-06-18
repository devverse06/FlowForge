import React from "react";
import { CONNECTIONS } from "@/lib/constant";
import ConnectionCard from "./_components/connection-card";
import { onDiscordConnect } from "./_actions/discord-connection";
import { onNotionConnect } from "./_actions/notion-connection";
import { onSlackConnect } from "./_actions/slack-connection";
import { currentUser } from "@clerk/nextjs/server";
import { getUserData, ensureUserExists } from "./_actions/get-user";

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

const Connections = async (props: Props) => {
  const searchParams = await props.searchParams;
  const {
    webhook_id,
    webhook_name,
    webhook_url,
    guild_id,
    guild_name,
    channel_id,
    access_token,
    workspace_name,
    workspace_icon,
    workspace_id,
    database_id,
    app_id,
    authed_user_id,
    authed_user_token,
    slack_access_token,
    bot_user_id,
    team_id,
    team_name,
  } = searchParams ?? {
    webhook_id: "",
    webhook_name: "",
    webhook_url: "",
    guild_id: "",
    guild_name: "",
    channel_id: "",
    access_token: "",
    workspace_name: "",
    workspace_icon: "",
    workspace_id: "",
    database_id: "",
    app_id: "",
    authed_user_id: "",
    authed_user_token: "",
    slack_access_token: "",
    bot_user_id: "",
    team_id: "",
    team_name: "",
  };

  const user = await currentUser();
  if (!user) return null;

  // ensure user exists in database before creating connections
  await ensureUserExists(user.id);

  const onUserConnections = async () => {
    await onDiscordConnect(
      Array.isArray(channel_id) ? channel_id[0] : channel_id || "",
      Array.isArray(webhook_id) ? webhook_id[0] : webhook_id || "",
      Array.isArray(webhook_name) ? webhook_name[0] : webhook_name || "",
      Array.isArray(webhook_url) ? webhook_url[0] : webhook_url || "",
      user.id,
      Array.isArray(guild_name) ? guild_name[0] : guild_name || "",
      Array.isArray(guild_id) ? guild_id[0] : guild_id || ""
    );
    await onNotionConnect(
      Array.isArray(access_token) ? access_token[0] : access_token || "",
      Array.isArray(workspace_id) ? workspace_id[0] : workspace_id || "",
      Array.isArray(workspace_icon) ? workspace_icon[0] : workspace_icon || "",
      Array.isArray(workspace_name) ? workspace_name[0] : workspace_name || "",
      Array.isArray(database_id) ? database_id[0] : database_id || "",
      user.id
    );

    await onSlackConnect(
      Array.isArray(app_id) ? app_id[0] : app_id || "",
      Array.isArray(authed_user_id) ? authed_user_id[0] : authed_user_id || "",
      Array.isArray(authed_user_token)
        ? authed_user_token[0]
        : authed_user_token || "",
      Array.isArray(slack_access_token)
        ? slack_access_token[0]
        : slack_access_token || "",
      Array.isArray(bot_user_id) ? bot_user_id[0] : bot_user_id || "",
      Array.isArray(team_id) ? team_id[0] : team_id || "",
      Array.isArray(team_name) ? team_name[0] : team_name || "",
      user.id
    );

    const connections: any = {};

    const user_info = await getUserData(user.id);

    user_info?.connections.forEach((connection) => {
      connections[connection.type] = true;
    });

    return {
      ...connections,
      "Google Drive": Boolean(user_info?.googleResourceId),
    };
  };

  const connections = await onUserConnections();
  return (
    <div className="relative flex flex-col gap-4">
      <h1 className="sticky top-0 z-[10] flex items-center justify-between border-b bg-background/50 p-6 text-4xl backdrop-blur-lg">
        connections
      </h1>
      <div className="relative flex flex-col gap-4">
        <section className="flex flex-col gap-4 p-6 text-muted-foreground">
          manage all your app connections here. reconnect periodically to keep
          your verification up to date.
          {CONNECTIONS.map((connection) => (
            <ConnectionCard
              key={connection.title}
              description={connection.description}
              title={connection.title}
              icon={connection.image}
              type={connection.title}
              connected={connections}
            />
          ))}
        </section>
      </div>
    </div>
  );
};

export default Connections;
