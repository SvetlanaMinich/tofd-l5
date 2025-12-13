import React from 'react';
import { Tag } from 'antd';
import { DealStatus } from '../../types/deal.types';
import { STATUS_COLORS, DEAL_STATUSES } from '../../utils/constants';

interface DealStatusBadgeProps {
  status: DealStatus;
}

export const DealStatusBadge: React.FC<DealStatusBadgeProps> = ({ status }) => {
  return (
    <Tag color={STATUS_COLORS[status]}>
      {DEAL_STATUSES[status]}
    </Tag>
  );
};

