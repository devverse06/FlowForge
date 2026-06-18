import React from "react";

const BillingPage = () => {
  return (
    <div className="relative flex flex-col gap-4">
      <h1 className="sticky top-0 z-[10] flex items-center border-b bg-background/50 p-6 text-4xl backdrop-blur-lg">
        Billing
      </h1>
      <section className="p-6">
        <p className="text-muted-foreground">
          Billing plans and payment actions are the next extension point. Core
          workflow automation is ready, and this page is now reserved for plan
          management.
        </p>
      </section>
    </div>
  );
};

export default BillingPage;
