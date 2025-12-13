import React from "react";
import { Card, Space, Typography } from "antd";
import { Deal } from "../../types/deal.types";
import { Role } from "../../types/user.types";
import { DealStatus } from "../../types/deal.types";
import { FundDealButton } from "./FundDealButton";
import { AcceptDealButton } from "./AcceptDealButton";
import { RejectDealButton } from "./RejectDealButton";
import { CompleteDealButton } from "./CompleteDealButton";
import { CancelDealButton } from "./CancelDealButton";
import { OpenDisputeButton } from "../Disputes/OpenDisputeButton";
import { useAuth } from "../../hooks/useAuth";

const { Text } = Typography;

interface DealActionsProps {
  deal: Deal;
  onActionSuccess?: () => void;
}

export const DealActions: React.FC<DealActionsProps> = ({
  deal,
  onActionSuccess,
}) => {
  const { user } = useAuth();
  if (!user) return null;

  const userRole: Role | null =
    user.id === deal.clientId
      ? Role.CLIENT
      : user.id === deal.freelancerId
      ? Role.FREELANCER
      : user.id === deal.arbiterId
      ? Role.ARBITER
      : null;

  const isClient = userRole === Role.CLIENT;
  const isFreelancer = userRole === Role.FREELANCER;
  const isArbiter = userRole === Role.ARBITER;
  const deadlineExpired = new Date(deal.deadline).getTime() <= Date.now();

  return (
    <Card title="Actions">
      <Space direction="vertical" style={{ width: "100%" }} size="middle">
        {isClient && deal.status === DealStatus.Draft && (
          <>
            <FundDealButton
              dealId={deal.id}
              amount={deal.amount}
              onSuccess={onActionSuccess}
            />
            <CancelDealButton dealId={deal.id} onSuccess={onActionSuccess} />
          </>
        )}

        {isClient && deal.status === DealStatus.Funded && deadlineExpired && (
          <CancelDealButton dealId={deal.id} onSuccess={onActionSuccess} />
        )}

        {isClient && deal.status === DealStatus.InProgress && (
          <>
            <CompleteDealButton dealId={deal.id} onSuccess={onActionSuccess} />
            <OpenDisputeButton dealId={deal.id} onSuccess={onActionSuccess} />
          </>
        )}

        {isFreelancer && deal.status === DealStatus.Funded && (
          <>
            <AcceptDealButton dealId={deal.id} onSuccess={onActionSuccess} />
            <RejectDealButton dealId={deal.id} onSuccess={onActionSuccess} />
          </>
        )}

        {isFreelancer && deal.status === DealStatus.InProgress && (
          <OpenDisputeButton dealId={deal.id} onSuccess={onActionSuccess} />
        )}

        {isArbiter && deal.status === DealStatus.InDispute && (
          <div>
            <Text type="secondary">
              Use the dispute resolution form below to resolve this dispute.
            </Text>
          </div>
        )}

        {!isClient && !isFreelancer && !isArbiter && (
          <Text type="secondary">You are not a participant in this deal.</Text>
        )}
      </Space>
    </Card>
  );
};
