import { postContentToWebHook } from "@/app/(main)/(pages)/connections/_actions/discord-connection";
import { onCreateNewPageInDatabase } from "@/app/(main)/(pages)/connections/_actions/notion-connection";
import { postMessageToSlack } from "@/app/(main)/(pages)/connections/_actions/slack-connection";
import { db } from "@/lib/db";
import axios from "axios";
import { headers } from "next/headers";

type WorkflowStep = "Discord" | "Slack" | "Notion" | "Wait" | string;

const parseFlowPath = (flowPath: string | null): WorkflowStep[] => {
  if (!flowPath) return [];
  try {
    const parsed = JSON.parse(flowPath);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const parseNotionTemplate = (template: string | null): string => {
  if (!template) return "";
  try {
    const parsed = JSON.parse(template);
    return typeof parsed === "string" ? parsed : JSON.stringify(parsed);
  } catch {
    return template;
  }
};

export async function POST() {
  const headersList = await headers();
  const channelResourceId = headersList.get("x-goog-resource-id");

  if (!channelResourceId) {
    return Response.json({ message: "success" }, { status: 200 });
  }

  const user = await db.user.findFirst({
    where: {
      googleResourceId: channelResourceId,
    },
    select: { clerkId: true, credits: true },
  });

  if (!user) {
    return Response.json({ message: "success" }, { status: 200 });
  }

  const isUnlimited = user.credits === "Unlimited";
  let remainingCredits = Number.parseInt(user.credits || "0", 10);

  if (!isUnlimited && remainingCredits <= 0) {
    return Response.json({ message: "no_credits" }, { status: 200 });
  }

  const workflows = await db.workflows.findMany({
    where: {
      userId: user.clerkId,
      publish: true,
    },
  });

  let executedCount = 0;

  for (const flow of workflows) {
    if (!isUnlimited && remainingCredits <= 0) {
      break;
    }

    const steps = parseFlowPath(flow.flowPath);
    if (!steps.length) {
      continue;
    }

    let executedThisFlow = false;

    for (let index = 0; index < steps.length; index++) {
      const step = steps[index];

      if (step === "Discord") {
        const discordWebhook = await db.discordWebhook.findFirst({
          where: { userId: flow.userId },
          select: { url: true },
        });
        if (discordWebhook?.url && flow.discordTemplate) {
          await postContentToWebHook(flow.discordTemplate, discordWebhook.url);
          executedThisFlow = true;
        }
      }

      if (step === "Slack") {
        if (flow.slackAccessToken && flow.slackTemplate && flow.slackChannels.length) {
          const channels = flow.slackChannels.map((channel) => ({
            label: channel,
            value: channel,
          }));
          await postMessageToSlack(
            flow.slackAccessToken,
            channels,
            flow.slackTemplate
          );
          executedThisFlow = true;
        }
      }

      if (step === "Notion") {
        if (flow.notionDbId && flow.notionAccessToken && flow.notionTemplate) {
          await onCreateNewPageInDatabase(
            flow.notionDbId,
            flow.notionAccessToken,
            parseNotionTemplate(flow.notionTemplate)
          );
          executedThisFlow = true;
        }
      }

      if (step === "Wait") {
        const remainingPath = steps.slice(index + 1);
        await db.workflows.update({
          where: { id: flow.id },
          data: { cronPath: JSON.stringify(remainingPath) },
        });

        if (process.env.CRON_JOB_KEY && process.env.CLOUDFLARE_URL) {
          try {
            await axios.put(
              "https://api.cron-job.org/jobs",
              {
                job: {
                  url: `${process.env.CLOUDFLARE_URL}?flow_id=${flow.id}`,
                  enabled: true,
                  schedule: {
                    timezone: "UTC",
                    expiresAt: 0,
                    hours: [-1],
                    mdays: [-1],
                    minutes: [-1],
                    months: [-1],
                    wdays: [-1],
                  },
                },
              },
              {
                headers: {
                  Authorization: `Bearer ${process.env.CRON_JOB_KEY}`,
                  "Content-Type": "application/json",
                },
              }
            );
          } catch (error) {
            console.error("Failed to schedule wait step", error);
          }
        }

        break;
      }
    }

    if (executedThisFlow) {
      executedCount += 1;
      if (!isUnlimited) {
        remainingCredits -= 1;
      }
    }
  }

  if (!isUnlimited) {
    await db.user.update({
      where: {
        clerkId: user.clerkId,
      },
      data: {
        credits: `${Math.max(remainingCredits, 0)}`,
      },
    });
  }

  return Response.json(
    {
      message: "flow completed",
      executed: executedCount,
    },
    {
      status: 200,
    }
  );
}
