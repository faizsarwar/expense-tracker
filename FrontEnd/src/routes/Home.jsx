import { useState, useEffect, useCallback } from 'react';
import { Button, Row, Col, Card, Statistic, Space, message } from 'antd';
import { PlusOutlined, ArrowUpOutlined, ArrowDownOutlined, WalletOutlined } from '@ant-design/icons';

import ContentPanel from '../components/core/layout/ContentPanel';
import TransactionList from '../components/transactions/TransactionList';
import TransactionForm from '../components/transactions/TransactionForm';
import Api from '../helpers/core/Api';

const Home = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await Api.get('/transactions');
      setTransactions(response.data);
    } catch (error) {
      message.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleAdd = () => {
    setEditingTransaction(null);
    setModalOpen(true);
  };

  const handleEdit = transaction => {
    setEditingTransaction(transaction);
    setModalOpen(true);
  };

  const handleDelete = async id => {
    try {
      await Api.delete(`/transactions/${id}`);
      message.success('Transaction deleted');
      fetchTransactions();
    } catch (error) {
      message.error('Failed to delete transaction');
    }
  };

  const handleSave = async values => {
    setSubmitting(true);
    try {
      if (editingTransaction) {
        await Api.patch(`/transactions/${editingTransaction._id}`, values);
        message.success('Transaction updated');
      } else {
        await Api.post('/transactions', values);
        message.success('Transaction added');
      }
      setModalOpen(false);
      fetchTransactions();
    } catch (error) {
      message.error('Failed to save transaction');
    } finally {
      setSubmitting(false);
    }
  };

  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  const balance = totalIncome - totalExpense;

  return (
    <ContentPanel title="Daily Expense & Income Diary" loading={loading}>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Row gutter={16}>
          <Col span={8}>
            <Card bordered={false}>
              <Statistic
                title="Total Income"
                value={totalIncome}
                precision={2}
                valueStyle={{ color: '#3f8600' }}
                prefix={<ArrowUpOutlined />}
                suffix="$"
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card bordered={false}>
              <Statistic
                title="Total Expense"
                value={totalExpense}
                precision={2}
                valueStyle={{ color: '#cf1322' }}
                prefix={<ArrowDownOutlined />}
                suffix="$"
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card bordered={false}>
              <Statistic
                title="Current Balance"
                value={balance}
                precision={2}
                valueStyle={{ color: balance >= 0 ? '#3f8600' : '#cf1322' }}
                prefix={<WalletOutlined />}
                suffix="$"
              />
            </Card>
          </Col>
        </Row>

        <Card
          title="Transactions"
          extra={
            <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
              Add Transaction
            </Button>
          }
        >
          <TransactionList transactions={transactions} onEdit={handleEdit} onDelete={handleDelete} loading={loading} />
        </Card>
      </Space>

      <TransactionForm
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSave={handleSave}
        initialValues={editingTransaction}
        loading={submitting}
        key={editingTransaction ? editingTransaction._id : 'new'}
      />
    </ContentPanel>
  );
};

export default Home;
