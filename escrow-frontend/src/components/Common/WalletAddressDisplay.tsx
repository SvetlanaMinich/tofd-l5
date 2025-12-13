import React, { useState } from 'react';
import { Button, Space } from 'antd';
import { CopyOutlined, CheckOutlined } from '@ant-design/icons';
import { truncateAddress } from '../../utils/formatters';
import { showSuccessToast } from '../../utils/toast';

interface WalletAddressDisplayProps {
  address: string;
  truncate?: boolean;
  copyable?: boolean;
}

export const WalletAddressDisplay: React.FC<WalletAddressDisplayProps> = ({
  address,
  truncate = true,
  copyable = true,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      showSuccessToast('Address copied!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      showSuccessToast('Failed to copy address');
    }
  };

  const displayAddress = truncate ? truncateAddress(address) : address;

  return (
    <Space>
      <span style={{ fontFamily: 'monospace' }}>{displayAddress}</span>
      {copyable && (
        <Button
          type="text"
          size="small"
          icon={copied ? <CheckOutlined /> : <CopyOutlined />}
          onClick={handleCopy}
        />
      )}
    </Space>
  );
};

