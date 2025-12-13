import React from "react";
import { Form, InputNumber, Button, Card, Space, Typography } from "antd";
import { Dispute } from "../../types/dispute.types";
import { Deal } from "../../types/deal.types";
import { useResolveDispute } from "../../hooks/useDisputes";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { lamportsToSol, solToLamports } from "../../utils/formatters";

const { Title, Text } = Typography;

interface ResolveDisputeFormProps {
  dispute: Dispute;
  deal: Deal;
  onSuccess?: () => void;
}

export const ResolveDisputeForm: React.FC<ResolveDisputeFormProps> = ({
  dispute,
  deal,
  onSuccess,
}) => {
  const [form] = Form.useForm();
  const resolveDisputeMutation = useResolveDispute();

  const dealAmountSol = lamportsToSol(deal.amount);

  const handleSubmit = async (values: {
    fundsToClient: number;
    fundsToFreelancer: number;
  }) => {
    const total = values.fundsToClient + values.fundsToFreelancer;
    if (total > dealAmountSol) {
      showErrorToast("Sum of payouts exceeds deal amount");
      return;
    }

    try {
      await resolveDisputeMutation.mutateAsync({
        disputeId: dispute.id,
        fundsToClient: solToLamports(values.fundsToClient),
        fundsToFreelancer: solToLamports(values.fundsToFreelancer),
      });
      showSuccessToast("Dispute resolved. Funds distributed.");
      form.resetFields();
      onSuccess?.();
    } catch (error: any) {
      showErrorToast(error.message || "Failed to resolve dispute");
    }
  };

  return (
    <Card>
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        <Title level={4}>Resolve Dispute</Title>
        <Text type="secondary">
          Distribute funds between client and freelancer. Total deal amount:{" "}
          <Text strong>{dealAmountSol.toFixed(2)} SOL</Text>
        </Text>

        <Form
          form={form}
          onFinish={handleSubmit}
          layout="vertical"
          initialValues={{
            fundsToClient: 0,
            fundsToFreelancer: 0,
          }}
        >
          <Form.Item
            name="fundsToClient"
            label="Funds to Client (SOL)"
            rules={[
              { required: true, message: "Please enter amount for client" },
              {
                type: "number",
                min: 0,
                message: "Amount must be non-negative",
              },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              max={dealAmountSol}
              step={0.01}
              precision={2}
              addonAfter="SOL"
            />
          </Form.Item>

          <Form.Item
            name="fundsToFreelancer"
            label="Funds to Freelancer (SOL)"
            rules={[
              { required: true, message: "Please enter amount for freelancer" },
              {
                type: "number",
                min: 0,
                message: "Amount must be non-negative",
              },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              max={dealAmountSol}
              step={0.01}
              precision={2}
              addonAfter="SOL"
            />
          </Form.Item>

          <Form.Item
            shouldUpdate={(prevValues, currentValues) =>
              prevValues.fundsToClient !== currentValues.fundsToClient ||
              prevValues.fundsToFreelancer !== currentValues.fundsToFreelancer
            }
          >
            {({ getFieldValue }) => {
              const clientAmount = getFieldValue("fundsToClient") || 0;
              const freelancerAmount = getFieldValue("fundsToFreelancer") || 0;
              const total = clientAmount + freelancerAmount;
              const remaining = dealAmountSol - total;

              return (
                <div>
                  <Text>
                    Total: <Text strong>{total.toFixed(2)} SOL</Text>
                  </Text>
                  {remaining > 0 && (
                    <Text type="secondary" style={{ marginLeft: 16 }}>
                      Remaining: {remaining.toFixed(2)} SOL (platform fee)
                    </Text>
                  )}
                  {total > dealAmountSol && (
                    <Text
                      type="danger"
                      style={{ display: "block", marginTop: 8 }}
                    >
                      Sum exceeds deal amount!
                    </Text>
                  )}
                </div>
              );
            }}
          </Form.Item>

          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={resolveDisputeMutation.isLoading}
            >
              Resolve Dispute
            </Button>
          </Form.Item>
        </Form>
      </Space>
    </Card>
  );
};
