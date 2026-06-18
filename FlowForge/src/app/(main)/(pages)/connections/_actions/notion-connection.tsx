"use server";

import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import { Client } from "@notionhq/client";

export const onNotionConnect = async (
  access_token: string,
  workspace_id: string,
  workspace_icon: string,
  workspace_name: string,
  database_id: string,
  id: string
) => {
  "use server";
  if (access_token) {
    const existingNotion = await db.notion.findFirst({
      where: {
        userId: id,
      },
      select: {
        id: true,
      },
    });

    const notionRecord = existingNotion
      ? await db.notion.update({
          where: {
            id: existingNotion.id,
          },
          data: {
            workspaceIcon: workspace_icon || "",
            accessToken: access_token,
            workspaceId: workspace_id || "",
            workspaceName: workspace_name || "",
            databaseId: database_id || "",
          },
          select: {
            id: true,
          },
        })
      : await db.notion.create({
        data: {
          userId: id,
          workspaceIcon: workspace_icon!,
          accessToken: access_token,
          workspaceId: workspace_id!,
          workspaceName: workspace_name!,
          databaseId: database_id,
        },
        select: {
          id: true,
        },
      });

    await db.connections.upsert({
      where: {
        userId_type: {
          userId: id,
          type: "Notion",
        },
      },
      create: {
        userId: id,
        type: "Notion",
        notionId: notionRecord.id,
      },
      update: {
        notionId: notionRecord.id,
      },
    });
  }
};
export const getNotionConnection = async () => {
  const user = await currentUser();
  if (user) {
    const connection = await db.notion.findFirst({
      where: {
        userId: user.id,
      },
    });
    if (connection) {
      return connection;
    }
  }
};

export const getNotionDatabase = async (
  databaseId: string,
  accessToken: string
) => {
  const notion = new Client({
    auth: accessToken,
  });
  const response = await notion.databases.retrieve({ database_id: databaseId });
  return response;
};

export const onCreateNewPageInDatabase = async (
  databaseId: string,
  accessToken: string,
  content: string
) => {
  const normalizedContent = String(content || "").trim();
  if (!databaseId || !accessToken || !normalizedContent) {
    return null;
  }

  const notion = new Client({
    auth: accessToken,
  });

  const database = await notion.databases.retrieve({
    database_id: databaseId,
  });

  if (!("properties" in database)) {
    return null;
  }

  const titleProperty = Object.entries(database.properties as Record<string, { type?: string }>).find(
    ([, property]) => property?.type === "title"
  );

  const titlePropertyName = titleProperty?.[0] || "Name";

  const response = await notion.pages.create({
    parent: {
      type: "database_id",
      database_id: databaseId,
    },
    properties: {
      [titlePropertyName]: {
        title: [
          {
            text: {
              content: normalizedContent,
            },
          },
        ],
      },
    },
  });
  if (response) {
    return response;
  }
};
