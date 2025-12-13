import React from "react";
import { Button, Card, Space, Typography, Row, Col } from "antd";
import { useNavigate } from "react-router-dom";
import {
  SafetyOutlined,
  CheckCircleOutlined,
  GlobalOutlined,
} from "@ant-design/icons";

const { Title, Paragraph } = Typography;

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div style={{ padding: "50px 20px", maxWidth: 1200, margin: "0 auto" }}>
      <Space
        direction="vertical"
        size="large"
        style={{ width: "100%", textAlign: "center" }}
      >
        <Title level={1}>FreelanceGuard Escrow</Title>
        <Title level={3} type="secondary">
          Secure freelance deals on Solana
        </Title>
        <Paragraph style={{ fontSize: 18 }}>
          Protect your payments and ensure fair transactions with
          blockchain-powered escrow
        </Paragraph>
        <Button
          type="primary"
          size="large"
          onClick={() => navigate("/register")}
        >
          Get Started
        </Button>
      </Space>

      <Row gutter={[24, 24]} style={{ marginTop: 80 }}>
        <Col xs={24} md={8}>
          <Card>
            <Space
              direction="vertical"
              align="center"
              style={{ width: "100%" }}
            >
              <SafetyOutlined style={{ fontSize: 48, color: "#1890ff" }} />
              <Title level={4}>Secure Payments</Title>
              <Paragraph>
                Your funds are held in escrow until work is completed and
                verified
              </Paragraph>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Space
              direction="vertical"
              align="center"
              style={{ width: "100%" }}
            >
              <CheckCircleOutlined style={{ fontSize: 48, color: "#52c41a" }} />
              <Title level={4}>Dispute Resolution</Title>
              <Paragraph>
                Independent arbiters help resolve conflicts fairly and
                transparently
              </Paragraph>
            </Space>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card>
            <Space
              direction="vertical"
              align="center"
              style={{ width: "100%" }}
            >
              <GlobalOutlined style={{ fontSize: 48, color: "#722ed1" }} />
              <Title level={4}>Transparent Blockchain</Title>
              <Paragraph>
                All transactions are recorded on Solana blockchain for
                transparency
              </Paragraph>
            </Space>
          </Card>
        </Col>
      </Row>

      <Card style={{ marginTop: 50 }}>
        <Title level={3}>How it works</Title>
        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Title level={4}>1. Create Deal</Title>
            <Paragraph>
              Client creates a deal with freelancer and arbiter, specifying
              amount and deadline
            </Paragraph>
          </Col>
          <Col xs={24} md={8}>
            <Title level={4}>2. Fund & Work</Title>
            <Paragraph>
              Client funds the escrow, freelancer accepts and completes the work
            </Paragraph>
          </Col>
          <Col xs={24} md={8}>
            <Title level={4}>3. Complete or Resolve</Title>
            <Paragraph>
              Client completes the deal or arbiter resolves any disputes
            </Paragraph>
          </Col>
        </Row>
      </Card>

      <div style={{ textAlign: "center", marginTop: 50 }}>
        <Button
          type="primary"
          size="large"
          onClick={() => navigate("/register")}
        >
          Create your wallet
        </Button>
      </div>
    </div>
  );
};
