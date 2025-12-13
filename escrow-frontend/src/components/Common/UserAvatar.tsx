import React from 'react';
import { Avatar } from 'antd';
import { truncateAddress } from '../../utils/formatters';

interface UserAvatarProps {
  walletAddress: string;
  size?: number;
  name?: string | null;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({ walletAddress, size = 40, name }) => {
  const displayName = name || truncateAddress(walletAddress, 2);
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <Avatar size={size} style={{ backgroundColor: '#1890ff' }}>
      {initials}
    </Avatar>
  );
};

