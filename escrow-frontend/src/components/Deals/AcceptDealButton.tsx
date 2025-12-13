import React, { useState } from "react";
import { Button } from "antd";
import { useAcceptDeal } from "../../hooks/useDeals";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { ConfirmDialog } from "../Common/ConfirmDialog";
import { setProcessingMutation } from "../../api/client";

interface AcceptDealButtonProps {
  dealId: string;
  onSuccess?: () => void;
}

export const AcceptDealButton: React.FC<AcceptDealButtonProps> = ({
  dealId,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const acceptDealMutation = useAcceptDeal();

  const handleAccept = async () => {
    try {
      setProcessingMutation(true);
      await acceptDealMutation.mutateAsync(dealId);
      showSuccessToast("Deal accepted successfully!");
      setOpen(false);
      onSuccess?.();
      // Даем время для инвалидации кэша
      setTimeout(() => {
        setProcessingMutation(false);
      }, 3000);
    } catch (error: any) {
      setProcessingMutation(false);
      showErrorToast(error.message || "Failed to accept deal");
    }
  };

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Accept Deal
      </Button>
      <ConfirmDialog
        open={open}
        title="Accept Deal"
        message="Are you sure you want to accept this deal?"
        onConfirm={handleAccept}
        onCancel={() => setOpen(false)}
        confirmLoading={acceptDealMutation.isLoading}
      />
    </>
  );
};
