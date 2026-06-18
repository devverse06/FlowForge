import React from "react";

const LogsPage = () => {
  return (
    <div className="relative flex flex-col gap-4">
      <h1 className="sticky top-0 z-[10] flex items-center border-b bg-background/50 p-6 text-4xl backdrop-blur-lg">
        Logs
      </h1>
      <section className="p-6">
        <p className="text-muted-foreground">
          Execution logs will appear here after workflow runs. Use Google Drive
          listener events to trigger runs and verify outputs in connected apps.
        </p>
      </section>
    </div>
  );
};

export default LogsPage;
