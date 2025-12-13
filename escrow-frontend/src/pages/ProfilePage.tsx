import React, { useEffect } from "react";
import {
  Card,
  Space,
  Typography,
  Form,
  Input,
  Button,
  Descriptions,
  Statistic,
  Row,
  Col,
} from "antd";
import { useAuth } from "../hooks/useAuth";
import { useUserBalance } from "../hooks/useUsers";
import { WalletAddressDisplay } from "../components/Common/WalletAddressDisplay";
import { AmountDisplay } from "../components/Common/AmountDisplay";
import { useUpdateUser } from "../hooks/useUsers";
import { showSuccessToast, showErrorToast } from "../utils/toast";
import { useDeals } from "../hooks/useDeals";
import { DealStatus } from "../types/deal.types";

const { Title, Text } = Typography;

export const ProfilePage: React.FC = () => {
  const { user, updateUser } = useAuth();
  const { data: balanceData } = useUserBalance(user?.walletAddress || "");
  const balance = balanceData?.balance;
  const updateUserMutation = useUpdateUser();
  const { data: dealsData } = useDeals();
  const [form] = Form.useForm();

  // Обновляем форму при изменении пользователя
  useEffect(() => {
    if (user) {
      form.setFieldsValue({
        name: user.name || "",
        email: user.email || "",
      });
    }
  }, [user, form]);

  if (!user) return null;

  const deals = dealsData?.deals || [];
  const userDeals = deals.filter(
    (d: any) =>
      d.clientId === user.id ||
      d.freelancerId === user.id ||
      d.arbiterId === user.id
  );
  const completedDeals = userDeals.filter(
    (d: any) => d.status === DealStatus.Completed
  );

  const handleSubmit = async (values: { name?: string; email?: string }) => {
    try {
      const updated = await updateUserMutation.mutateAsync({
        walletAddress: user.walletAddress,
        data: {
          name: values.name || undefined,
          email: values.email || undefined,
        },
      });
      updateUser(updated.user);
      // Обновляем форму с новыми значениями
      form.setFieldsValue({
        name: updated.user.name || "",
        email: updated.user.email || "",
      });
      showSuccessToast("Profile updated successfully!");
    } catch (error: any) {
      showErrorToast(error.message || "Failed to update profile");
    }
  };

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Title level={2}>Profile</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <Card title="User Information">
            <Descriptions bordered column={1}>
              <Descriptions.Item label="Wallet Address">
                <WalletAddressDisplay address={user.walletAddress} />
              </Descriptions.Item>
              <Descriptions.Item label="Role">
                <Text strong>{user.role}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Name">
                {user.name || <Text type="secondary">Not set</Text>}
              </Descriptions.Item>
              <Descriptions.Item label="Email">
                {user.email || <Text type="secondary">Not set</Text>}
              </Descriptions.Item>
              <Descriptions.Item label="Balance">
                {balance ? (
                  <AmountDisplay lamports={balance.lamports} />
                ) : (
                  <Text>Loading...</Text>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} md={12}>
          <Card title="Statistics">
            <Space direction="vertical" style={{ width: "100%" }}>
              <Statistic title="Total Deals" value={userDeals.length} />
              <Statistic
                title="Completed Deals"
                value={completedDeals.length}
                valueStyle={{ color: "#52c41a" }}
              />
            </Space>
          </Card>
        </Col>
      </Row>

      <Card title="Edit Profile">
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
          initialValues={{
            name: user.name || "",
            email: user.email || "",
          }}
        >
          <Form.Item name="name" label="Name">
            <Input placeholder="Your name" />
          </Form.Item>
          <Form.Item name="email" label="Email">
            <Input type="email" placeholder="your@email.com" />
          </Form.Item>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={updateUserMutation.isLoading}
            >
              Update Profile
            </Button>
          </Form.Item>
        </Form>
      </Card>
    </Space>
  );
};
