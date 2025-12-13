import React from 'react';
import { Deal } from '../../types/deal.types';
import { DealCard } from './DealCard';
import { EmptyState } from '../Common/EmptyState';
import { LoadingSpinner } from '../Common/LoadingSpinner';

interface DealsListProps {
  deals: Deal[];
  loading?: boolean;
}

export const DealsList: React.FC<DealsListProps> = ({ deals, loading }) => {
  if (loading) {
    return <LoadingSpinner tip="Loading deals..." />;
  }

  if (deals.length === 0) {
    return <EmptyState title="No deals found" description="Create your first deal to get started" />;
  }

  return (
    <div>
      {deals.map((deal) => (
        <DealCard key={deal.id} deal={deal} />
      ))}
    </div>
  );
};

