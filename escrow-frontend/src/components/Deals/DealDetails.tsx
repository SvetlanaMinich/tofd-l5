import React from "react";
import { Card, Space, Typography, Descriptions } from "antd";
import { Deal } from "../../types/deal.types";
import { WalletAddressDisplay } from "../Common/WalletAddressDisplay";
import { AmountDisplay } from "../Common/AmountDisplay";
import { DealStatusBadge } from "./DealStatusBadge";
import { formatDate, formatRelativeTime } from "../../utils/formatters";

const { Title, Text } = Typography;

interface DealDetailsProps {
  deal: Deal;
}

export const DealDetails: React.FC<DealDetailsProps> = ({ deal }) => {
  const feePercent = (deal.fee / 100).toFixed(2);

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Card>
        <Space direction="vertical" size="middle" style={{ width: "100%" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "start",
            }}
          >
            <Title level={2} style={{ margin: 0 }}>
              {deal.title}
            </Title>
            <DealStatusBadge status={deal.status} />
          </div>

          <Descriptions bordered column={1}>
            <Descriptions.Item label="Amount">
              <AmountDisplay lamports={deal.amount} />
            </Descriptions.Item>
            <Descriptions.Item label="Platform Fee">
              {feePercent}%
            </Descriptions.Item>
            <Descriptions.Item label="Deadline">
              {formatDate(deal.deadline)}
              <Text type="secondary" style={{ marginLeft: 8 }}>
                ({formatRelativeTime(deal.deadline)})
              </Text>
            </Descriptions.Item>
            <Descriptions.Item label="Created">
              {formatDate(deal.createdAt)}
              <Text type="secondary" style={{ marginLeft: 8 }}>
                ({formatRelativeTime(deal.createdAt)})
              </Text>
            </Descriptions.Item>
          </Descriptions>
        </Space>
      </Card>

      <Card title="Participants">
        <Descriptions bordered column={1}>
          <Descriptions.Item label="Client">
            <Space>
              <WalletAddressDisplay
                address={deal.client?.walletAddress || ""}
              />
              {deal.client?.name && (
                <Text type="secondary">({deal.client.name})</Text>
              )}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="Freelancer">
            <Space>
              <WalletAddressDisplay
                address={deal.freelancer?.walletAddress || ""}
              />
              {deal.freelancer?.name && (
                <Text type="secondary">({deal.freelancer.name})</Text>
              )}
            </Space>
          </Descriptions.Item>
          <Descriptions.Item label="Arbiter">
            <Space>
              <WalletAddressDisplay
                address={deal.arbiter?.walletAddress || ""}
              />
              {deal.arbiter?.name && (
                <Text type="secondary">({deal.arbiter.name})</Text>
              )}
            </Space>
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {deal.description && (
        <Card title="Description">
          <Text>{deal.description}</Text>
        </Card>
      )}
    </Space>
  );
};
