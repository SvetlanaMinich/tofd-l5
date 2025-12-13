import React from 'react';
import { Card, Space, Typography } from 'antd';
import { useNavigate } from 'react-router-dom';
import { Deal } from '../../types/deal.types';
import { DealStatusBadge } from './DealStatusBadge';
import { AmountDisplay } from '../Common/AmountDisplay';
import { WalletAddressDisplay } from '../Common/WalletAddressDisplay';
import { formatDate } from '../../utils/formatters';

const { Title, Text } = Typography;

interface DealCardProps {
  deal: Deal;
}

export const DealCard: React.FC<DealCardProps> = ({ deal }) => {
  const navigate = useNavigate();

  return (
    <Card
      hoverable
      onClick={() => navigate(`/deals/${deal.id}`)}
      style={{ marginBottom: 16 }}
    >
      <Space direction="vertical" style={{ width: '100%' }} size="small">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
          <Title level={4} style={{ margin: 0 }}>
            {deal.title}
          </Title>
          <DealStatusBadge status={deal.status} />
        </div>
        <div>
          <Text strong>Amount: </Text>
          <AmountDisplay lamports={deal.amount} />
        </div>
        <div>
          <Text strong>Deadline: </Text>
          <Text>{formatDate(deal.deadline)}</Text>
        </div>
        <div>
          <Text strong>Client: </Text>
          <WalletAddressDisplay address={deal.client?.walletAddress || ''} />
        </div>
        <div>
          <Text strong>Freelancer: </Text>
          <WalletAddressDisplay address={deal.freelancer?.walletAddress || ''} />
        </div>
      </Space>
    </Card>
  );
};

