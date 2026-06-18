import { ClipboardList, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';
import OrderForm from './OrderForm.jsx';

export default function Orders({ customers, products, orders, selectedOrder, onCreate, onDelete, onSelectOrder }) {
  return (
    <section className="view">
      <div className="panel">
        <div className="panel-heading">
          <h2>Create Order</h2>
        </div>
        <OrderForm customers={customers} products={products} onSubmit={onCreate} />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>Order List</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Items</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>
                  <td>{order.customer_name}</td>
                  <td>{formatCurrency(order.total_amount)}</td>
                  <td>{order.items.length}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="secondary-button compact"
                        type="button"
                        onClick={() => onSelectOrder(order.id)}
                      >
                        <ClipboardList size={16} />
                        Details
                      </button>
                      <button
                        className="danger-button compact"
                        type="button"
                        onClick={() => onDelete(order.id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-cell">
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selectedOrder && (
        <div className="panel">
          <div className="panel-heading">
            <h2>Order Details #{selectedOrder.id}</h2>
          </div>
          <div className="detail-grid">
            <span>Customer</span>
            <strong>{selectedOrder.customer_name}</strong>
            <span>Total Amount</span>
            <strong>{formatCurrency(selectedOrder.total_amount)}</strong>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>SKU</th>
                  <th>Quantity</th>
                  <th>Unit Price</th>
                  <th>Line Total</th>
                </tr>
              </thead>
              <tbody>
                {selectedOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td>{item.product_name}</td>
                    <td>{item.sku}</td>
                    <td>{item.quantity}</td>
                    <td>{formatCurrency(item.unit_price)}</td>
                    <td>{formatCurrency(item.line_total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}

