"use client";

import { FileUploaderRegular } from "@uploadcare/react-uploader/next";
import "@uploadcare/react-uploader/core.css";
import { useRouter } from "next/navigation";
import { useRef } from "react";
import type { OutputCollectionState } from "@uploadcare/react-uploader";

type Props = {
  onUpload: (cdnUrl: string) => Promise<any>;
};

function UploadCareButton({ onUpload }: Props) {
  const router = useRouter();
  const uploaderRef = useRef(null);

  const handleChangeEvent = async (event: OutputCollectionState) => {
    const uploadedFiles = event.allEntries.filter(
      (file) => file.status === "success"
    );

    if (uploadedFiles.length > 0) {
      const cdnUrl = uploadedFiles[0].cdnUrl;
      if (cdnUrl) {
        try {
          const result = await onUpload(cdnUrl);
          if (result) {
            router.refresh();
          }
        } catch (error) {
          console.error("Upload callback failed:", error);
        }
      }
    }
  };

  return (
    <div>
      <FileUploaderRegular
        sourceList="local, camera, facebook, gdrive"
        classNameUploader="uc-light"
        pubkey="63709ddda3faac267dcf"
        onChange={handleChangeEvent}
      />
    </div>
  );
}

export default UploadCareButton;
