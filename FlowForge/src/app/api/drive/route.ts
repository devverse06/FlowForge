import { NextResponse } from "next/server";
import { auth, clerkClient } from "@clerk/nextjs/server";
import { google } from "googleapis";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json(
        { message: { files: [] }, error: "unauthorized" },
        { status: 401 }
      );
    }

    const clerk = await clerkClient();
    const oauthTokens = await clerk.users.getUserOauthAccessToken(
      userId,
      "oauth_google"
    );
    const accessToken = oauthTokens.data[0]?.token;

    if (!accessToken) {
      return NextResponse.json(
        { message: { files: [] }, error: "google_not_connected" },
        { status: 400 }
      );
    }

    const oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      process.env.OAUTH2_REDIRECT_URI
    );
    oauth2Client.setCredentials({ access_token: accessToken });

    const drive = google.drive({ version: "v3", auth: oauth2Client });
    const response = await drive.files.list({
      pageSize: 20,
      orderBy: "modifiedTime desc",
      fields:
        "files(id,kind,name,mimeType,modifiedTime,webViewLink),nextPageToken",
    });

    return NextResponse.json({
      message: {
        files: response.data.files ?? [],
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "unknown_error";
    return NextResponse.json(
      { message: { files: [] }, error: message },
      { status: 500 }
    );
  }
}
