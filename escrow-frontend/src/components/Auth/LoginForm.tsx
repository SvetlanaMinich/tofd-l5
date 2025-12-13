import React, { useState } from "react";
import { Input, Button, Card, Typography, Space } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginSchema } from "../../utils/validators";
import { authApi } from "../../api/auth.api";
import { useAuth } from "../../hooks/useAuth";
import { showSuccessToast, showErrorToast } from "../../utils/toast";

const { Title, Text } = Typography;

interface LoginFormData {
  walletAddress: string;
}

export const LoginForm: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    mode: "onSubmit",
    defaultValues: {
      walletAddress: "",
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    console.log("Form submitted with data:", data); // Для отладки
    setLoading(true);
    try {
      const response = await authApi.login(data);
      login(response.token, response.user);
      showSuccessToast("Login successful!");
      navigate("/dashboard");
    } catch (error: any) {
      showErrorToast(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 500, margin: "0 auto", marginTop: 50 }}>
      <Space direction="vertical" size="large" style={{ width: "100%" }}>
        <Title level={2}>Login</Title>
        <Text type="secondary">Enter your wallet address to login</Text>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Space direction="vertical" size="middle" style={{ width: "100%" }}>
            <div>
              <label htmlFor="walletAddress">Wallet Address</label>
              <Controller
                name="walletAddress"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="walletAddress"
                    placeholder="Enter your Solana wallet address"
                    status={errors.walletAddress ? "error" : ""}
                    size="large"
                  />
                )}
              />
              {errors.walletAddress && (
                <Text type="danger" style={{ display: "block", marginTop: 4 }}>
                  {errors.walletAddress.message}
                </Text>
              )}
            </div>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={loading}
              size="large"
            >
              Login
            </Button>
          </Space>
        </form>
      </Space>
    </Card>
  );
};
