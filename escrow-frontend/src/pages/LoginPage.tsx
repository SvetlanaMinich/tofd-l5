import React from "react";
import { Link } from "react-router-dom";
import { Typography } from "antd";
import { LoginForm } from "../components/Auth/LoginForm";

const { Text } = Typography;

export const LoginPage: React.FC = () => {
  return (
    <div>
      <LoginForm />
      <div style={{ textAlign: "center", marginTop: 20 }}>
        <Text type="secondary">
          Don't have a wallet? <Link to="/register">Register</Link>
        </Text>
      </div>
    </div>
  );
};
