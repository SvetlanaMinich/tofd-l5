import React, { useState } from "react";
import { Button } from "antd";
import { useCompleteDeal } from "../../hooks/useDeals";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { ConfirmDialog } from "../Common/ConfirmDialog";
import { setProcessingMutation } from "../../api/client";

interface CompleteDealButtonProps {
  dealId: string;
  onSuccess?: () => void;
}

export const CompleteDealButton: React.FC<CompleteDealButtonProps> = ({
  dealId,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const completeDealMutation = useCompleteDeal();

  const handleComplete = async () => {
    try {
      setProcessingMutation(true);
      await completeDealMutation.mutateAsync(dealId);
      showSuccessToast("Deal completed! Funds sent to freelancer.");
      setOpen(false);
      onSuccess?.();
      // Даем время для инвалидации кэша
      setTimeout(() => {
        setProcessingMutation(false);
      }, 3000);
    } catch (error: any) {
      setProcessingMutation(false);
      showErrorToast(error.message || "Failed to complete deal");
    }
  };

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Complete Deal
      </Button>
      <ConfirmDialog
        open={open}
        title="Complete Deal"
        message="Are you sure the work is completed?"
        onConfirm={handleComplete}
        onCancel={() => setOpen(false)}
        confirmLoading={completeDealMutation.isLoading}
      />
    </>
  );
};
