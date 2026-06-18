"use client";
import React from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useModal } from "@/providers/modal-provider";
import CustomModal from "@/components/global/custom-modal";
import Workflowform from "@/components/forms/workflow-form";

type Props = {};

const WorkflowButton = (_props: Props) => {
  const { setOpen } = useModal();
  const handleClick = () => {
    setOpen(
      <CustomModal
        title="create a workflow automation"
        subheading="automate your routine tasks effortlessly with powerful workflows."
      >
        <Workflowform />
      </CustomModal>
    );
  };

  return (
    <Button size={"icon"} onClick={handleClick}>
      <Plus />
    </Button>
  );
};

export default WorkflowButton;
