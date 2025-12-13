import React from "react";
import { Link } from "react-router-dom";
import { Typography } from "antd";
import { RegisterForm } from "../components/Auth/RegisterForm";

const { Text } = Typography;

export const RegisterPage: React.FC = () => {
  return (
    <div>
      <RegisterForm />
      <div style={{ textAlign: "center", marginTop: 20 }}>
        <Text type="secondary">
          Already have a wallet? <Link to="/login">Login</Link>
        </Text>
      </div>
    </div>
  );
};
