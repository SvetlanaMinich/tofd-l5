import React from "react";
import { Layout, Typography } from "antd";

const { Footer: AntFooter } = Layout;
const { Text } = Typography;

export const Footer: React.FC = () => {
  return (
    <AntFooter style={{ textAlign: "center", background: "#fff" }}>
      <Text type="secondary">
        © {new Date().getFullYear()} Escrow Platform. All rights reserved.
      </Text>
    </AntFooter>
  );
};
