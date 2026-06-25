import { Form, Input, InputNumber, DatePicker, Select, Modal } from 'antd';
import dayjs from 'dayjs';

const { Option } = Select;

const TransactionForm = ({ open, onCancel, onSave, initialValues, loading }) => {
  const [form] = Form.useForm();

  const handleOk = () => {
    form.validateFields().then(values => {
      onSave(values);
    });
  };

  return (
    <Modal
      open={open}
      title={initialValues ? 'Edit Transaction' : 'Add Transaction'}
      okText={initialValues ? 'Update' : 'Add'}
      cancelText="Cancel"
      onCancel={() => {
        form.resetFields();
        onCancel();
      }}
      onOk={handleOk}
      confirmLoading={loading}
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={
          initialValues
            ? {
                ...initialValues,
                date: dayjs(initialValues.date)
              }
            : {
                type: 'expense',
                date: dayjs()
              }
        }
        onFinish={onSave}
      >
        <Form.Item name="type" label="Type" rules={[{ required: true, message: 'Please select type' }]}>
          <Select placeholder="Select type">
            <Option value="income">Income</Option>
            <Option value="expense">Expense</Option>
          </Select>
        </Form.Item>

        <Form.Item name="amount" label="Amount" rules={[{ required: true, message: 'Please enter amount' }]}>
          <InputNumber min={0} style={{ width: '100%' }} precision={2} />
        </Form.Item>

        <Form.Item name="category" label="Category" rules={[{ required: true, message: 'Please enter category' }]}>
          <Input placeholder="e.g., Food, Salary, Rent" />
        </Form.Item>

        <Form.Item name="date" label="Date" rules={[{ required: true, message: 'Please select date' }]}>
          <DatePicker style={{ width: '100%' }} />
        </Form.Item>

        <Form.Item name="description" label="Description">
          <Input.TextArea placeholder="Enter description (optional)" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default TransactionForm;
