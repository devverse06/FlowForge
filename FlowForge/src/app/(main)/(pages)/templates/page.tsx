import React from "react";

const TemplatesPage = () => {
  return (
    <div className="relative flex flex-col gap-4">
      <h1 className="sticky top-0 z-[10] flex items-center border-b bg-background/50 p-6 text-4xl backdrop-blur-lg">
        Templates
      </h1>
      <section className="p-6">
        <p className="text-muted-foreground">
          Save reusable workflow blueprints here. Start by creating and saving
          templates from the Workflow Editor.
        </p>
      </section>
    </div>
  );
};

export default TemplatesPage;
