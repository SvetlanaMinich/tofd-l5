import React from "react";
import { Typography, Space } from "antd";
import { useDeals } from "../hooks/useDeals";
import { DealsList } from "../components/Deals/DealsList";
import { DealsFilters } from "../components/Deals/DealsFilters";
import { LoadingSpinner } from "../components/Common/LoadingSpinner";
import { useDealsStore } from "../store/deals.store";

const { Title } = Typography;

export const DealsListPage: React.FC = () => {
  const { filters } = useDealsStore();
  const { data: dealsData, isLoading } = useDeals(filters);

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Title level={2}>My Deals</Title>
      <DealsFilters />
      {isLoading ? (
        <LoadingSpinner />
      ) : (
        <DealsList deals={dealsData?.deals || []} loading={isLoading} />
      )}
    </Space>
  );
};
