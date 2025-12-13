import React, { useState } from "react";
import { Button, Modal } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import { useRejectDeal } from "../../hooks/useDeals";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { ConfirmDialog } from "../Common/ConfirmDialog";
import { setProcessingMutation } from "../../api/client";

interface RejectDealButtonProps {
  dealId: string;
  onSuccess?: () => void;
}

export const RejectDealButton: React.FC<RejectDealButtonProps> = ({
  dealId,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const rejectDealMutation = useRejectDeal();

  const handleReject = async () => {
    try {
      setProcessingMutation(true);
      await rejectDealMutation.mutateAsync(dealId);
      showSuccessToast("Deal rejected. Funds returned to client.");
      setOpen(false);
      onSuccess?.();
      // Даем время для инвалидации кэша
      setTimeout(() => {
        setProcessingMutation(false);
      }, 3000);
    } catch (error: any) {
      setProcessingMutation(false);
      showErrorToast(error.message || "Failed to reject deal");
    }
  };

  return (
    <>
      <Button danger onClick={() => setOpen(true)}>
        Reject Deal
      </Button>
      <ConfirmDialog
        open={open}
        title="Reject Deal"
        message="Are you sure you want to reject this deal? Funds will be returned to the client."
        onConfirm={handleReject}
        onCancel={() => setOpen(false)}
        confirmLoading={rejectDealMutation.isLoading}
      />
    </>
  );
};
