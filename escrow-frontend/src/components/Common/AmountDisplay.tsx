import React from 'react';
import { formatSol } from '../../utils/formatters';

interface AmountDisplayProps {
  lamports: number | string;
  decimals?: number;
  showLabel?: boolean;
}

export const AmountDisplay: React.FC<AmountDisplayProps> = ({
  lamports,
  decimals = 2,
  showLabel = true,
}) => {
  const formatted = formatSol(lamports, decimals);
  return <span>{formatted}</span>;
};

