import React, { useState } from "react";
import { Button } from "antd";
import { useCancelDeal } from "../../hooks/useDeals";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { ConfirmDialog } from "../Common/ConfirmDialog";

interface CancelDealButtonProps {
  dealId: string;
  onSuccess?: () => void;
}

export const CancelDealButton: React.FC<CancelDealButtonProps> = ({
  dealId,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const cancelDealMutation = useCancelDeal();

  const handleCancel = async () => {
    try {
      await cancelDealMutation.mutateAsync(dealId);
      showSuccessToast("Deal cancelled. Funds returned.");
      setOpen(false);
      onSuccess?.();
    } catch (error: any) {
      showErrorToast(error.message || "Failed to cancel deal");
    }
  };

  return (
    <>
      <Button danger onClick={() => setOpen(true)}>
        Cancel Deal
      </Button>
      <ConfirmDialog
        open={open}
        title="Cancel Deal"
        message="Are you sure you want to cancel this deal?"
        onConfirm={handleCancel}
        onCancel={() => setOpen(false)}
        confirmLoading={cancelDealMutation.isLoading}
      />
    </>
  );
};
