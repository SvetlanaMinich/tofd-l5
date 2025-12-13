import React from "react";
import { Timeline, Card } from "antd";
import { CheckCircleOutlined, ClockCircleOutlined } from "@ant-design/icons";
import { DealStatus } from "../../types/deal.types";
import { DEAL_STATUSES } from "../../utils/constants";

interface DealTimelineProps {
  status: DealStatus;
}

const statusOrder: DealStatus[] = [
  DealStatus.Draft,
  DealStatus.Funded,
  DealStatus.InProgress,
  DealStatus.Completed,
];

export const DealTimeline: React.FC<DealTimelineProps> = ({ status }) => {
  const currentIndex = statusOrder.indexOf(status);
  const isCompleted = status === DealStatus.Completed;
  const isCancelled = status === DealStatus.Cancelled;
  const isResolved = status === DealStatus.Resolved;
  const isInDispute = status === DealStatus.InDispute;

  return (
    <Card title="Deal Timeline">
      <Timeline>
        {statusOrder.map((s, index) => {
          const isPast = currentIndex > index;
          const isCurrent =
            currentIndex === index &&
            !isCancelled &&
            !isResolved &&
            !isInDispute;

          return (
            <Timeline.Item
              key={s}
              dot={
                isPast || isCurrent ? (
                  <CheckCircleOutlined style={{ color: "#52c41a" }} />
                ) : (
                  <ClockCircleOutlined style={{ color: "#d9d9d9" }} />
                )
              }
              color={isPast || isCurrent ? "green" : "gray"}
            >
              <div
                style={{
                  fontWeight: isCurrent ? "bold" : "normal",
                  color: isCurrent ? "#52c41a" : isPast ? "#52c41a" : "#8c8c8c",
                }}
              >
                {DEAL_STATUSES[s]}
              </div>
            </Timeline.Item>
          );
        })}
        {isCancelled && (
          <Timeline.Item
            dot={<ClockCircleOutlined style={{ color: "#ff4d4f" }} />}
            color="red"
          >
            <div style={{ fontWeight: "bold", color: "#ff4d4f" }}>
              {DEAL_STATUSES[DealStatus.Cancelled]}
            </div>
          </Timeline.Item>
        )}
        {isInDispute && (
          <Timeline.Item
            dot={<ClockCircleOutlined style={{ color: "#ff4d4f" }} />}
            color="red"
          >
            <div style={{ fontWeight: "bold", color: "#ff4d4f" }}>
              {DEAL_STATUSES[DealStatus.InDispute]}
            </div>
          </Timeline.Item>
        )}
        {isResolved && (
          <Timeline.Item
            dot={<CheckCircleOutlined style={{ color: "#52c41a" }} />}
            color="green"
          >
            <div style={{ fontWeight: "bold", color: "#52c41a" }}>
              {DEAL_STATUSES[DealStatus.Resolved]}
            </div>
          </Timeline.Item>
        )}
      </Timeline>
    </Card>
  );
};
