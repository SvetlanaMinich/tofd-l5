import React from "react";
import {
  Input,
  InputNumber,
  DatePicker,
  Select,
  Button,
  Card,
  Space,
  Typography,
} from "antd";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate } from "react-router-dom";
import { createDealSchema } from "../../utils/validators";
import { useCreateDeal } from "../../hooks/useDeals";
import { useArbiters } from "../../hooks/useArbiters";
import { solToLamports } from "../../utils/formatters";
import {
  PERCENT_TO_BASIS_POINTS,
  DEFAULT_FEE_BASIS_POINTS,
} from "../../utils/constants";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import dayjs from "dayjs";

const { TextArea } = Input;
const { Option } = Select;
const { Title, Text } = Typography;

interface CreateDealFormData {
  title: string;
  description?: string;
  freelancerWallet: string;
  arbiterWallet: string;
  amount: number; // in SOL
  fee: number; // in percentage (0-100)
  deadline: Date;
}

export const CreateDealForm: React.FC = () => {
  const navigate = useNavigate();
  const createDealMutation = useCreateDeal();
  const { data: arbitersData } = useArbiters();

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateDealFormData>({
    resolver: yupResolver(createDealSchema),
    mode: "onSubmit",
    defaultValues: {
      fee: DEFAULT_FEE_BASIS_POINTS / PERCENT_TO_BASIS_POINTS, // 5%
      description: "",
    },
  });

  const onSubmit = async (data: CreateDealFormData) => {
    console.log("Form submitted with data:", data); // Для отладки
    try {
      // Convert SOL to lamports
      const amountLamports = solToLamports(data.amount);
      // Convert percentage to basis points
      const feeBasisPoints = Math.round(data.fee * PERCENT_TO_BASIS_POINTS);

      const response = await createDealMutation.mutateAsync({
        freelancerWallet: data.freelancerWallet,
        arbiterWallet: data.arbiterWallet,
        amount: amountLamports,
        fee: feeBasisPoints,
        deadline: data.deadline.toISOString(),
        title: data.title,
        description: data.description,
      });

      showSuccessToast("Deal created successfully!");
      navigate(`/deals/${response.deal.id}`);
    } catch (error: any) {
      showErrorToast(error.message || "Failed to create deal");
    }
  };

  return (
    <Card>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Title level={3}>Create New Deal</Title>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <div>
              <label htmlFor="title">Title *</label>
              <Controller
                name="title"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="title"
                    placeholder="Deal title"
                    status={errors.title ? "error" : ""}
                    size="large"
                  />
                )}
              />
              {errors.title && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.title.message}
                </Text>
              )}
            </div>

            <div>
              <label htmlFor="description">Description</label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <TextArea
                    {...field}
                    id="description"
                    placeholder="Deal description"
                    rows={4}
                  />
                )}
              />
            </div>

            <div>
              <label htmlFor="freelancerWallet">
                Freelancer Wallet Address *
              </label>
              <Controller
                name="freelancerWallet"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="freelancerWallet"
                    placeholder="Enter freelancer's Solana wallet address"
                    status={errors.freelancerWallet ? "error" : ""}
                    size="large"
                  />
                )}
              />
              {errors.freelancerWallet && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.freelancerWallet.message}
                </Text>
              )}
            </div>

            <div>
              <label htmlFor="arbiterWallet">Arbiter *</label>
              <Controller
                name="arbiterWallet"
                control={control}
                render={({ field }) => (
                  <Select
                    {...field}
                    id="arbiterWallet"
                    size="large"
                    style={{ width: "100%" }}
                    placeholder="Select an arbiter"
                    status={errors.arbiterWallet ? "error" : ""}
                  >
                    {(arbitersData?.arbiters || []).map((arbiter: any) => (
                      <Option
                        key={arbiter.walletAddress}
                        value={arbiter.walletAddress}
                      >
                        {arbiter.name || arbiter.walletAddress}
                      </Option>
                    ))}
                  </Select>
                )}
              />
              {errors.arbiterWallet && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.arbiterWallet.message}
                </Text>
              )}
            </div>

            <div>
              <label htmlFor="amount">Amount (SOL) *</label>
              <Controller
                name="amount"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    id="amount"
                    style={{ width: "100%" }}
                    placeholder="0.00"
                    min={0.001}
                    step={0.01}
                    precision={3}
                    addonAfter="SOL"
                    size="large"
                    status={errors.amount ? "error" : ""}
                  />
                )}
              />
              {errors.amount && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.amount.message}
                </Text>
              )}
            </div>

            <div>
              <label htmlFor="fee">Platform Fee (%) *</label>
              <Controller
                name="fee"
                control={control}
                render={({ field }) => (
                  <InputNumber
                    {...field}
                    id="fee"
                    style={{ width: "100%" }}
                    placeholder="5"
                    min={0}
                    max={100}
                    step={0.1}
                    precision={1}
                    addonAfter="%"
                    size="large"
                    status={errors.fee ? "error" : ""}
                  />
                )}
              />
              {errors.fee && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.fee.message}
                </Text>
              )}
            </div>

            <div>
              <label htmlFor="deadline">Deadline *</label>
              <Controller
                name="deadline"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    {...field}
                    id="deadline"
                    style={{ width: "100%" }}
                    size="large"
                    showTime
                    format="YYYY-MM-DD HH:mm"
                    disabledDate={(current) =>
                      current && current < dayjs().startOf("day")
                    }
                    value={field.value ? dayjs(field.value) : undefined}
                    onChange={(date) => {
                      field.onChange(date ? date.toDate() : undefined);
                    }}
                    status={errors.deadline ? "error" : ""}
                  />
                )}
              />
              {errors.deadline && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.deadline.message}
                </Text>
              )}
            </div>

            <Button
              type="primary"
              htmlType="submit"
              block
              size="large"
              loading={createDealMutation.isLoading}
            >
              Create Deal
            </Button>
          </Space>
        </form>
      </Space>
    </Card>
  );
};
