import React, { useState } from "react";
import { Button } from "antd";
import { useFundDeal } from "../../hooks/useDeals";
import { AmountDisplay } from "../Common/AmountDisplay";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { ConfirmDialog } from "../Common/ConfirmDialog";
import { setProcessingMutation } from "../../api/client";

interface FundDealButtonProps {
  dealId: string;
  amount: string; // lamports as string
  onSuccess?: () => void;
}

export const FundDealButton: React.FC<FundDealButtonProps> = ({
  dealId,
  amount,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const fundDealMutation = useFundDeal();

  const handleFund = async () => {
    try {
      setProcessingMutation(true);
      await fundDealMutation.mutateAsync(dealId);
      showSuccessToast("Deal funded successfully!");
      setOpen(false);
      onSuccess?.();
      // Даем время для инвалидации кэша
      setTimeout(() => {
        setProcessingMutation(false);
      }, 3000);
    } catch (error: any) {
      setProcessingMutation(false);
      showErrorToast(error.message || "Failed to fund deal");
    }
  };

  return (
    <>
      <Button type="primary" onClick={() => setOpen(true)}>
        Fund Deal (<AmountDisplay lamports={amount} />)
      </Button>
      <ConfirmDialog
        open={open}
        title="Fund Deal"
        message={
          <span>
            Are you sure you want to fund this deal with{" "}
            <AmountDisplay lamports={amount} />?
          </span>
        }
        onConfirm={handleFund}
        onCancel={() => setOpen(false)}
        confirmLoading={fundDealMutation.isLoading}
      />
    </>
  );
};
