import { useState } from 'react';
import { Plus, Save, X } from 'lucide-react';

export default function OrderForm({ customers, products, onSubmit }) {
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: 1 }]);
  const canCreateOrder = customers.length > 0 && products.length > 0;

  function updateItem(index, field, value) {
    setItems((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item,
      ),
    );
  }

  function addItem() {
    setItems((current) => [...current, { product_id: '', quantity: 1 }]);
  }

  function removeItem(index) {
    setItems((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function submit(event) {
    event.preventDefault();
    await onSubmit({
      customer_id: Number(customerId),
      items: items.map((item) => ({
        product_id: Number(item.product_id),
        quantity: Number(item.quantity),
      })),
    });
    setCustomerId('');
    setItems([{ product_id: '', quantity: 1 }]);
  }

  return (
    <form className="order-form" onSubmit={submit}>
      <label>
        Customer
        <select
          required
          disabled={!canCreateOrder}
          value={customerId}
          onChange={(event) => setCustomerId(event.target.value)}
        >
          <option value="">Select customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.full_name}
            </option>
          ))}
        </select>
      </label>

      <div className="order-items">
        {items.map((item, index) => (
          <div className="order-item-row" key={`${index}-${item.product_id}`}>
            <label>
              Product
              <select
                required
                disabled={!canCreateOrder}
                value={item.product_id}
                onChange={(event) => updateItem(index, 'product_id', event.target.value)}
              >
                <option value="">Select product</option>
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.quantity_in_stock})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Quantity
              <input
                required
                min="1"
                step="1"
                type="number"
                disabled={!canCreateOrder}
                value={item.quantity}
                onChange={(event) => updateItem(index, 'quantity', event.target.value)}
              />
            </label>
            {items.length > 1 && (
              <button
                className="icon-button remove-item"
                type="button"
                onClick={() => removeItem(index)}
                aria-label="Remove item"
              >
                <X size={18} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="form-actions">
        <button
          className="secondary-button"
          type="button"
          disabled={!canCreateOrder}
          onClick={addItem}
        >
          <Plus size={18} />
          Add Item
        </button>
        <button className="primary-button" type="submit" disabled={!canCreateOrder}>
          <Save size={18} />
          Create Order
        </button>
      </div>
    </form>
  );
}

