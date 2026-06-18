import { useEffect, useMemo, useState } from 'react';
import { api } from './api.js';
import AppLayout from './components/AppLayout.jsx';
import Message from './components/Message.jsx';
import { tabs } from './constants.js';
import Customers from './features/customers/Customers.jsx';
import Dashboard from './features/dashboard/Dashboard.jsx';
import Orders from './features/orders/Orders.jsx';
import Products from './features/products/Products.jsx';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);

  const activeLabel = useMemo(
    () => tabs.find((tab) => tab.id === activeTab)?.label || 'Dashboard',
    [activeTab],
  );

  async function runAction(action, successMessage) {
    try {
      await action();
      if (successMessage) {
        setMessage({ type: 'success', text: successMessage });
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const [productData, customerData, orderData] = await Promise.all([
        api.listProducts(),
        api.listCustomers(),
        api.listOrders(),
      ]);
      setProducts(productData);
      setCustomers(customerData);
      setOrders(orderData);
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function createProduct(payload) {
    await runAction(async () => {
      await api.createProduct(payload);
      await loadData();
    }, 'Product saved.');
  }

  async function updateProduct(id, payload) {
    await runAction(async () => {
      await api.updateProduct(id, payload);
      await loadData();
    }, 'Product updated.');
  }

  async function deleteProduct(id) {
    if (!window.confirm('Delete this product?')) return;
    await runAction(async () => {
      await api.deleteProduct(id);
      await loadData();
    }, 'Product deleted.');
  }

  async function createCustomer(payload) {
    await runAction(async () => {
      await api.createCustomer(payload);
      await loadData();
    }, 'Customer saved.');
  }

  async function deleteCustomer(id) {
    if (!window.confirm('Delete this customer?')) return;
    await runAction(async () => {
      await api.deleteCustomer(id);
      await loadData();
    }, 'Customer deleted.');
  }

  async function createOrder(payload) {
    await runAction(async () => {
      const order = await api.createOrder(payload);
      setSelectedOrder(order);
      await loadData();
    }, 'Order created.');
  }

  async function deleteOrder(id) {
    if (!window.confirm('Delete this order?')) return;
    await runAction(async () => {
      await api.deleteOrder(id);
      setSelectedOrder(null);
      await loadData();
    }, 'Order deleted.');
  }

  async function selectOrder(id) {
    await runAction(async () => {
      const order = await api.getOrder(id);
      setSelectedOrder(order);
    });
  }

  return (
    <AppLayout
      activeTab={activeTab}
      activeLabel={activeLabel}
      loading={loading}
      onRefresh={loadData}
      onTabChange={setActiveTab}
    >
      <Message message={message} onClose={() => setMessage(null)} />

      {activeTab === 'dashboard' && (
        <Dashboard products={products} customers={customers} orders={orders} />
      )}
      {activeTab === 'products' && (
        <Products
          products={products}
          onCreate={createProduct}
          onUpdate={updateProduct}
          onDelete={deleteProduct}
        />
      )}
      {activeTab === 'customers' && (
        <Customers customers={customers} onCreate={createCustomer} onDelete={deleteCustomer} />
      )}
      {activeTab === 'orders' && (
        <Orders
          customers={customers}
          products={products}
          orders={orders}
          selectedOrder={selectedOrder}
          onCreate={createOrder}
          onDelete={deleteOrder}
          onSelectOrder={selectOrder}
        />
      )}
    </AppLayout>
  );
}
