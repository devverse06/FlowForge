import React from "react";
import { db } from "@/lib/db";
import { currentUser } from "@clerk/nextjs/server";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const DashboardPage = async () => {
  const user = await currentUser();
  if (!user) return null;

  const [workflowCount, publishedCount, connectionCount] = await Promise.all([
    db.workflows.count({ where: { userId: user.id } }),
    db.workflows.count({ where: { userId: user.id, publish: true } }),
    db.connections.count({ where: { userId: user.id } }),
  ]);

  return (
    <div className="relative flex flex-col gap-4">
      <h1 className="sticky top-0 z-[10] flex items-center border-b bg-background/50 p-6 text-4xl backdrop-blur-lg">
        Dashboard
      </h1>
      <section className="grid gap-4 p-6 md:grid-cols-3">
        <div className="rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">Total Workflows</p>
          <p className="mt-2 text-3xl font-semibold">{workflowCount}</p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">Published Workflows</p>
          <p className="mt-2 text-3xl font-semibold">{publishedCount}</p>
        </div>
        <div className="rounded-xl border p-4">
          <p className="text-sm text-muted-foreground">Connected Apps</p>
          <p className="mt-2 text-3xl font-semibold">{connectionCount}</p>
        </div>
      </section>
      <section className="p-6 pt-0">
        <Link
          href="/workflows"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-primary-foreground"
        >
          Manage Workflows <ArrowRight size={16} />
        </Link>
      </section>
    </div>
  );
};

export default DashboardPage;
