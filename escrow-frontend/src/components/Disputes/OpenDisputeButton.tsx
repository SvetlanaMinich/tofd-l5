import React, { useState } from "react";
import { Button, Modal, Form, Input } from "antd";
import { ExclamationCircleOutlined } from "@ant-design/icons";
import { useOpenDispute } from "../../hooks/useDisputes";
import { showSuccessToast, showErrorToast } from "../../utils/toast";

interface OpenDisputeButtonProps {
  dealId: string;
  onSuccess?: () => void;
}

export const OpenDisputeButton: React.FC<OpenDisputeButtonProps> = ({
  dealId,
  onSuccess,
}) => {
  const [open, setOpen] = useState(false);
  const [form] = Form.useForm();
  const openDisputeMutation = useOpenDispute();

  const handleOpen = () => {
    setOpen(true);
  };

  const handleSubmit = async (values: { reason: string }) => {
    try {
      await openDisputeMutation.mutateAsync({
        dealId,
        reason: values.reason,
      });
      showSuccessToast("Dispute opened. Arbiter will review.");
      form.resetFields();
      setOpen(false);
      onSuccess?.();
    } catch (error: any) {
      showErrorToast(error.message || "Failed to open dispute");
    }
  };

  return (
    <>
      <Button danger icon={<ExclamationCircleOutlined />} onClick={handleOpen}>
        Open Dispute
      </Button>
      <Modal
        title="Open Dispute"
        open={open}
        onCancel={() => {
          setOpen(false);
          form.resetFields();
        }}
        onOk={() => form.submit()}
        confirmLoading={openDisputeMutation.isLoading}
      >
        <Form form={form} onFinish={handleSubmit} layout="vertical">
          <Form.Item
            name="reason"
            label="Reason"
            rules={[
              { required: true, message: "Please enter a reason" },
              { min: 3, message: "Reason must be at least 3 characters" },
            ]}
          >
            <Input.TextArea
              rows={4}
              placeholder="Describe the reason for opening this dispute..."
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
