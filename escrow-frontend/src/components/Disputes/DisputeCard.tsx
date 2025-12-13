import React from "react";
import { Card, Space, Typography, Tag } from "antd";
import { Dispute } from "../../types/dispute.types";
import { WalletAddressDisplay } from "../Common/WalletAddressDisplay";
import { AmountDisplay } from "../Common/AmountDisplay";
import { formatDate, formatRelativeTime } from "../../utils/formatters";

const { Title, Text } = Typography;

interface DisputeCardProps {
  dispute: Dispute;
}

export const DisputeCard: React.FC<DisputeCardProps> = ({ dispute }) => {
  return (
    <Card style={{ marginBottom: 16 }}>
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "start",
          }}
        >
          <Title level={5} style={{ margin: 0 }}>
            Dispute
          </Title>
          <Tag color={dispute.resolved ? "success" : "warning"}>
            {dispute.resolved ? "Resolved" : "Pending"}
          </Tag>
        </div>

        <div>
          <Text strong>Initiator: </Text>
          <WalletAddressDisplay
            address={dispute.initiator?.walletAddress || ""}
          />
        </div>

        <div>
          <Text strong>Reason: </Text>
          <Text>{dispute.reason}</Text>
        </div>

        {dispute.resolved && (
          <>
            {dispute.fundsToClient && (
              <div>
                <Text strong>Funds to Client: </Text>
                <AmountDisplay lamports={dispute.fundsToClient} />
              </div>
            )}
            {dispute.fundsToFreelancer && (
              <div>
                <Text strong>Funds to Freelancer: </Text>
                <AmountDisplay lamports={dispute.fundsToFreelancer} />
              </div>
            )}
            {dispute.resolvedAt && (
              <div>
                <Text strong>Resolved: </Text>
                <Text>{formatDate(dispute.resolvedAt)}</Text>
                <Text type="secondary" style={{ marginLeft: 8 }}>
                  ({formatRelativeTime(dispute.resolvedAt)})
                </Text>
              </div>
            )}
          </>
        )}

        <div>
          <Text type="secondary">
            Created {formatRelativeTime(dispute.createdAt)}
          </Text>
        </div>
      </Space>
    </Card>
  );
};
