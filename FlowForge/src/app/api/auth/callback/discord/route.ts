import axios from "axios";
import { NextResponse, NextRequest } from "next/server";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const redirectUri =
    process.env.DISCORD_REDIRECT_URI ||
    `${appUrl}/api/auth/callback/discord`;

  if (code) {
    const data = new URLSearchParams();
    data.append("client_id", process.env.DISCORD_CLIENT_ID!);
    data.append("client_secret", process.env.DISCORD_CLIENT_SECRET!);
    data.append("grant_type", "authorization_code");
    data.append("redirect_uri", redirectUri);
    data.append("code", code.toString());
    try {
      const output = await axios.post(
        "https://discord.com/api/oauth2/token",
        data,
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        }
      );

      if (output.data?.webhook) {
        const access = output.data.access_token;
        const userGuilds = await axios.get("https://discord.com/api/users/@me/guilds", {
          headers: {
            Authorization: `Bearer ${access}`,
          },
        });

        const guildName =
          userGuilds.data?.find(
            (guild: { id: string; name: string }) =>
              guild.id === output.data.webhook.guild_id
          )?.name || "";

        const redirectUrl = new URL("/connections", appUrl);
        redirectUrl.searchParams.set("webhook_id", output.data.webhook.id || "");
        redirectUrl.searchParams.set("webhook_url", output.data.webhook.url || "");
        redirectUrl.searchParams.set("webhook_name", output.data.webhook.name || "");
        redirectUrl.searchParams.set(
          "guild_id",
          output.data.webhook.guild_id || ""
        );
        redirectUrl.searchParams.set("guild_name", guildName);
        redirectUrl.searchParams.set(
          "channel_id",
          output.data.webhook.channel_id || ""
        );

        return NextResponse.redirect(redirectUrl);
      }
    } catch (error) {
      console.error("Discord OAuth callback failed", error);
    }
  }

  return NextResponse.redirect(new URL("/connections", appUrl));
}
