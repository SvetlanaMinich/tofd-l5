import React from 'react';
import { Form, Select, Radio, Button, Space } from 'antd';
import { DealStatus } from '../../types/deal.types';
import { useDealsStore } from '../../store/deals.store';

const { Option } = Select;

export const DealsFilters: React.FC = () => {
  const { filters, setFilters } = useDealsStore();
  const [form] = Form.useForm();

  const handleApply = () => {
    const values = form.getFieldsValue();
    setFilters(values);
  };

  const handleReset = () => {
    form.resetFields();
    setFilters({});
  };

  return (
    <Form form={form} layout="inline" initialValues={filters}>
      <Form.Item name="status" label="Status">
        <Select style={{ width: 150 }} allowClear placeholder="All statuses">
          {Object.values(DealStatus).map((status) => (
            <Option key={status} value={status}>
              {status}
            </Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item name="role" label="My Role">
        <Radio.Group>
          <Radio.Button value="client">Client</Radio.Button>
          <Radio.Button value="freelancer">Freelancer</Radio.Button>
          <Radio.Button value="arbiter">Arbiter</Radio.Button>
        </Radio.Group>
      </Form.Item>
      <Form.Item>
        <Space>
          <Button type="primary" onClick={handleApply}>
            Apply
          </Button>
          <Button onClick={handleReset}>Reset</Button>
        </Space>
      </Form.Item>
    </Form>
  );
};

