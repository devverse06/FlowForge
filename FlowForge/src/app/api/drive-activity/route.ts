import { google } from "googleapis";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { db } from "@/lib/db";

export async function GET() {
  if (!process.env.CLOUDFLARE_URL) {
    return new NextResponse("CLOUDFLARE_URL is not configured", {
      status: 500,
    });
  }

  const oauth2Client = new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.OAUTH2_REDIRECT_URI
  );

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ message: "User not found" });
  }

  const clerk = await clerkClient();
  const clerkResponse = await clerk.users.getUserOauthAccessToken(
    userId,
    "oauth_google"
  );

  const accessToken = clerkResponse.data[0]?.token;
  if (!accessToken) {
    return NextResponse.json({ message: "No Google access token found" });
  }
  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  const drive = google.drive({
    version: "v3",
    auth: oauth2Client,
  });

  const channelId = uuidv4();

  const startPageTokenRes = await drive.changes.getStartPageToken({});
  const startPageToken = startPageTokenRes.data.startPageToken;
  if (startPageToken == null) {
    throw new Error("startPageToken is unexpectedly null");
  }

  const listener = await drive.changes.watch({
    pageToken: startPageToken,
    supportsAllDrives: true,
    supportsTeamDrives: true,
    requestBody: {
      id: channelId,
      type: "web_hook",
      address: `${process.env.CLOUDFLARE_URL}/api/drive-activity/notification`,
      kind: "api#channel",
    },
  });

  if (listener.status == 200) {
    //if listener is created then store its channel id in db
    const channelStored = await db.user.update({
      where: {
        clerkId: userId,
      },
      data: {
        googleResourceId: listener.data.resourceId,
      },
    });

    if (channelStored) {
      return new NextResponse("listening to changes..");
    }
  }

  return new NextResponse("something went wrong, try again");
}
