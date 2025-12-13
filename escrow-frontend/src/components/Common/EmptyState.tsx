import React from "react";
import { Empty } from "antd";

interface EmptyStateProps {
  title?: string;
  description?: string;
  actionButton?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionButton,
}) => {
  return (
    <Empty
      description={
        <div>
          {title && <h3>{title}</h3>}
          {description && <p>{description}</p>}
        </div>
      }
    >
      {actionButton}
    </Empty>
  );
};
