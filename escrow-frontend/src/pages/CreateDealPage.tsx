import React from "react";
import { Typography, Card, Space } from "antd";
import { CreateDealForm } from "../components/Deals/CreateDealForm";

const { Title, Paragraph } = Typography;

export const CreateDealPage: React.FC = () => {
  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Title level={2}>Create New Deal</Title>
      <CreateDealForm />
      <Card>
        <Title level={4}>How escrow works</Title>
        <Paragraph>
          <ul>
            <li>Create a deal with freelancer and arbiter</li>
            <li>Fund the escrow with SOL</li>
            <li>Freelancer accepts and completes the work</li>
            <li>Client completes the deal or opens a dispute</li>
            <li>Arbiter resolves disputes if needed</li>
          </ul>
        </Paragraph>
      </Card>
    </Space>
  );
};
