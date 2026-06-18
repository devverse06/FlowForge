"use server";
import { Option } from "@/components/ui/multiple-selector";
import { db } from "@/lib/db";
import { auth, currentUser } from "@clerk/nextjs/server";

export const getGoogleListener = async () => {
  const { userId } = await auth();

  if (userId) {
    const listener = await db.user.findUnique({
      where: {
        clerkId: userId,
      },
      select: {
        googleResourceId: true,
      },
    });

    if (listener) return listener;
  }
};

export const onFlowPublish = async (workflowId: string, state: boolean) => {
  const published = await db.workflows.update({
    where: {
      id: workflowId,
    },
    data: {
      publish: state,
    },
  });

  if (published.publish) return "workflow published";
  return "workflow unpublished";
};

export const onCreateNodeTemplate = async (
  content: string,
  type: string,
  workflowId: string,
  channels?: Option[],
  accessToken?: string,
  notionDbId?: string
) => {
  if (type === "Discord") {
    const response = await db.workflows.update({
      where: {
        id: workflowId,
      },
      data: {
        discordTemplate: content,
      },
    });

    if (response) {
      return "discord template saved";
    }
  }
  if (type === "Slack") {
    const selectedChannelIds = Array.from(
      new Set(
        (channels ?? [])
          .map((channel) => channel.value)
          .filter((channelId) => !!channelId)
      )
    );

    const response = await db.workflows.update({
      where: {
        id: workflowId,
      },
      data: {
        slackTemplate: content,
        slackAccessToken: accessToken || null,
        slackChannels: {
          set: selectedChannelIds,
        },
      },
    });

    if (response) {
      return "slack template saved";
    }
  }

  if (type === "Notion") {
    const response = await db.workflows.update({
      where: {
        id: workflowId,
      },
      data: {
        notionTemplate: content,
        notionAccessToken: accessToken,
        notionDbId: notionDbId,
      },
    });

    if (response) return "notion template saved";
  }
};

export const onGetWorkflows = async () => {
  const { userId } = await auth();
  if (userId) {
    const workflow = await db.workflows.findMany({
      where: {
        userId: userId,
      },
    });

    if (workflow) return workflow;
  }

  return [];
};

export const onCreateWorkflow = async (name: string, description: string) => {
  const user = await currentUser();
  if (!user) return { message: "user not found" };

  await db.user.upsert({
    where: {
      clerkId: user.id,
    },
    update: {},
    create: {
      clerkId: user.id,
      email: user.emailAddresses[0]?.emailAddress || `${user.id}@zynk.local`,
      name: `${user.firstName || ""} ${user.lastName || ""}`.trim() || null,
      profileImage: user.imageUrl || null,
    },
  });

  const workflow = await db.workflows.create({
    data: {
      userId: user.id,
      name,
      description,
    },
  });

  if (workflow) return { message: "workflow created" };
  return { message: "workflow could not be created. try again." };
};

export const onGetNodesEdges = async (flowId: string) => {
  const nodesEdges = await db.workflows.findUnique({
    where: {
      id: flowId,
    },
    select: {
      nodes: true,
      edges: true,
    },
  });
  if (nodesEdges?.nodes && nodesEdges?.edges) return nodesEdges;
};
