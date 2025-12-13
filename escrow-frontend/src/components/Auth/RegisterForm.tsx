import React, { useState } from "react";
import { Form, Input, Button, Card, Typography, Space, Alert } from "antd";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { registerSchema } from "../../utils/validators";
import { authApi } from "../../api/auth.api";
import { useAuth } from "../../hooks/useAuth";
import { showSuccessToast, showErrorToast } from "../../utils/toast";
import { WalletAddressDisplay } from "../Common/WalletAddressDisplay";

const { Title, Text } = Typography;

interface RegisterFormData {
  name?: string;
  email?: string;
}

export const RegisterForm: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    setLoading(true);
    try {
      // Отправляем только непустые значения
      const registerData: RegisterFormData = {};
      if (data.name && data.name.trim()) {
        registerData.name = data.name.trim();
      }
      if (data.email && data.email.trim()) {
        registerData.email = data.email.trim();
      }

      const response = await authApi.register(registerData);
      setWalletAddress(response.walletAddress);
      showSuccessToast("Wallet created successfully! Airdrop requested.");

      // Auto login after registration
      setTimeout(async () => {
        try {
          const loginResponse = await authApi.login({
            walletAddress: response.walletAddress,
          });
          login(loginResponse.token, loginResponse.user);
          navigate("/dashboard");
        } catch (error: any) {
          showErrorToast(error.message || "Auto login failed");
        }
      }, 1000);
    } catch (error: any) {
      showErrorToast(error.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (walletAddress) {
    return (
      <Card style={{ maxWidth: 500, margin: "0 auto", marginTop: 50 }}>
        <Space direction="vertical" size="large" style={{ width: "100%" }}>
          <Title level={3}>Wallet Created!</Title>
          <Alert
            message="Your wallet has been created successfully"
            description={
              <div>
                <Text strong>Wallet Address: </Text>
                <WalletAddressDisplay address={walletAddress} />
                <br />
                <Text
                  type="secondary"
                  style={{ marginTop: 8, display: "block" }}
                >
                  Airdrop requested. You will be logged in automatically...
                </Text>
              </div>
            }
            type="success"
            showIcon
          />
        </Space>
      </Card>
    );
  }

  return (
    <Card style={{ maxWidth: 500, margin: "0 auto", marginTop: 50 }}>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Title level={2}>Create Wallet</Title>
        <Text type="secondary">
          Create a new wallet to start using the Escrow platform. Your wallet
          will be generated automatically.
        </Text>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <div>
              <label htmlFor="name">Name (optional)</label>
              <Input
                id="name"
                {...register("name")}
                placeholder="Your name"
                status={errors.name ? "error" : ""}
              />
              {errors.name && <Text type="danger">{errors.name.message}</Text>}
            </div>

            <div>
              <label htmlFor="email">Email (optional)</label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="your@email.com"
                status={errors.email ? "error" : ""}
              />
              {errors.email && (
                <Text type="danger">{errors.email.message}</Text>
              )}
            </div>

            <Button type="primary" htmlType="submit" block loading={loading}>
              Create Wallet
            </Button>
          </Space>
        </form>
      </Space>
    </Card>
  );
};
