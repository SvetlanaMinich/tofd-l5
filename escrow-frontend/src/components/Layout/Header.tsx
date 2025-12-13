import React from "react";
import { Layout, Space, Typography, Button, Dropdown, Avatar } from "antd";
import { LogoutOutlined, UserOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { WalletAddressDisplay } from "../Common/WalletAddressDisplay";
import { AmountDisplay } from "../Common/AmountDisplay";
import { useUserBalance } from "../../hooks/useUsers";

const { Header: AntHeader } = Layout;
const { Text } = Typography;

export const Header: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data: balanceData } = useUserBalance(user?.walletAddress || "");
  const balance = balanceData?.balance;

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const menuItems = [
    {
      key: "profile",
      label: "Profile",
      icon: <UserOutlined />,
      onClick: () => navigate("/profile"),
    },
    {
      key: "logout",
      label: "Logout",
      icon: <LogoutOutlined />,
      onClick: handleLogout,
    },
  ];

  if (!user) return null;

  return (
    <AntHeader
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#fff",
        padding: "0 24px",
        boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ cursor: "pointer" }} onClick={() => navigate("/dashboard")}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Escrow Platform
        </Typography.Title>
      </div>

      <Space size="large">
        <Space>
          <Text strong>Balance: </Text>
          {balance ? (
            <AmountDisplay lamports={balance.lamports} />
          ) : (
            <Text>Loading...</Text>
          )}
        </Space>

        <Space>
          <Text strong>Wallet: </Text>
          <WalletAddressDisplay address={user.walletAddress} />
        </Space>

        <Dropdown menu={{ items: menuItems }} placement="bottomRight">
          <Avatar icon={<UserOutlined />} style={{ cursor: "pointer" }} />
        </Dropdown>
      </Space>
    </AntHeader>
  );
};
