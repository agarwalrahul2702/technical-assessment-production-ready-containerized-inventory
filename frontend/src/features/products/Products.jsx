import { useState } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { formatCurrency } from '../../utils/formatCurrency.js';
import ProductForm from './ProductForm.jsx';

export default function Products({ products, onCreate, onUpdate, onDelete }) {
  const [editingProduct, setEditingProduct] = useState(null);

  async function submitProduct(payload) {
    if (editingProduct) {
      await onUpdate(editingProduct.id, payload);
      setEditingProduct(null);
      return;
    }
    await onCreate(payload);
  }

  return (
    <section className="view">
      <div className="panel">
        <div className="panel-heading">
          <h2>{editingProduct ? 'Update Product' : 'Add Product'}</h2>
        </div>
        <ProductForm
          editingProduct={editingProduct}
          onSubmit={submitProduct}
          onCancel={() => setEditingProduct(null)}
        />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>Product List</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>SKU</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>{product.sku}</td>
                  <td>{formatCurrency(product.price)}</td>
                  <td>{product.quantity_in_stock}</td>
                  <td>
                    <div className="row-actions">
                      <button
                        className="secondary-button compact"
                        type="button"
                        onClick={() => setEditingProduct(product)}
                      >
                        <Pencil size={16} />
                        Edit
                      </button>
                      <button
                        className="danger-button compact"
                        type="button"
                        onClick={() => onDelete(product.id)}
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr>
                  <td colSpan="5" className="empty-cell">
                    No products found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

