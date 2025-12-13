import React from "react";
import { Card, Row, Col, Statistic, Typography, Space, Button } from "antd";
import { useNavigate } from "react-router-dom";
import { useDeals } from "../hooks/useDeals";
import { DealStatus } from "../types/deal.types";
import { DealsList } from "../components/Deals/DealsList";
import { LoadingSpinner } from "../components/Common/LoadingSpinner";
import { ArrowRightOutlined, PlusOutlined } from "@ant-design/icons";

const { Title } = Typography;

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { data: dealsData, isLoading } = useDeals();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  const deals = dealsData?.deals || [];
  const activeDeals = deals.filter(
    (d: any) =>
      d.status === DealStatus.Draft ||
      d.status === DealStatus.Funded ||
      d.status === DealStatus.InProgress ||
      d.status === DealStatus.InDispute
  );
  const completedDeals = deals.filter(
    (d: any) => d.status === DealStatus.Completed
  );

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Title level={2}>Dashboard</Title>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic title="Total Deals" value={deals.length} />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Active Deals"
              value={activeDeals.length}
              valueStyle={{ color: "#1890ff" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Completed Deals"
              value={completedDeals.length}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="In Dispute"
              value={
                deals.filter((d: any) => d.status === DealStatus.InDispute)
                  .length
              }
              valueStyle={{ color: "#ff4d4f" }}
            />
          </Card>
        </Col>
      </Row>

      <Card
        title="Recent Deals"
        extra={
          <Space>
            <Button
              icon={<PlusOutlined />}
              onClick={() => navigate("/deals/create")}
            >
              Create Deal
            </Button>
            <Button
              type="link"
              icon={<ArrowRightOutlined />}
              onClick={() => navigate("/deals")}
            >
              View All
            </Button>
          </Space>
        }
      >
        {deals.length > 0 ? (
          <DealsList deals={deals.slice(0, 5)} loading={false} />
        ) : (
          <div style={{ textAlign: "center", padding: 40 }}>
            <p>No deals yet. Create your first deal to get started!</p>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => navigate("/deals/create")}
            >
              Create Deal
            </Button>
          </div>
        )}
      </Card>
    </Space>
  );
};
