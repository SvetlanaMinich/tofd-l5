import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Space, Card, Button } from "antd";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useDeal } from "../hooks/useDeals";
import { DealDetails } from "../components/Deals/DealDetails";
import { DealTimeline } from "../components/Deals/DealTimeline";
import { DealActions } from "../components/Deals/DealActions";
import { DisputeCard } from "../components/Disputes/DisputeCard";
import { ResolveDisputeForm } from "../components/Disputes/ResolveDisputeForm";
import { LoadingSpinner } from "../components/Common/LoadingSpinner";
import { EmptyState } from "../components/Common/EmptyState";
import { useAuth } from "../hooks/useAuth";
import { Role } from "../types/user.types";
import { DealStatus } from "../types/deal.types";

export const DealDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: dealData, isLoading, error } = useDeal(id || "");

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (error || !dealData) {
    return (
      <EmptyState
        title="Deal not found"
        description="The deal you're looking for doesn't exist or you don't have access to it."
        actionButton={
          <Button type="primary" onClick={() => navigate("/deals")}>
            Back to Deals
          </Button>
        }
      />
    );
  }

  const deal = dealData;
  const userRole: Role | null =
    user?.id === deal.clientId
      ? Role.CLIENT
      : user?.id === deal.freelancerId
      ? Role.FREELANCER
      : user?.id === deal.arbiterId
      ? Role.ARBITER
      : null;

  const isArbiter = userRole === Role.ARBITER;
  const activeDispute = deal.disputes?.find((d: any) => !d.resolved);

  return (
    <Space direction="vertical" size="large" style={{ width: "100%" }}>
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/deals")}>
        Back to Deals
      </Button>

      <DealDetails deal={deal} />
      <DealTimeline status={deal.status} />
      <DealActions
        deal={deal}
        onActionSuccess={() => window.location.reload()}
      />

      {activeDispute && (
        <>
          <DisputeCard dispute={activeDispute} />
          {isArbiter && deal.status === DealStatus.InDispute && (
            <ResolveDisputeForm
              dispute={activeDispute}
              deal={deal}
              onSuccess={() => window.location.reload()}
            />
          )}
        </>
      )}

      {deal.disputes && deal.disputes.length > 0 && (
        <Card title="All Disputes">
          <Space direction="vertical" style={{ width: "100%" }}>
            {deal.disputes.map((dispute: any) => (
              <DisputeCard key={dispute.id} dispute={dispute} />
            ))}
          </Space>
        </Card>
      )}
    </Space>
  );
};
