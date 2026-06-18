import { useEffect, useState } from 'react';
import { Plus, Save, X } from 'lucide-react';

const initialProductForm = {
  name: '',
  sku: '',
  price: '',
  quantity_in_stock: '',
};

export default function ProductForm({ editingProduct, onSubmit, onCancel }) {
  const [form, setForm] = useState(initialProductForm);

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name,
        sku: editingProduct.sku,
        price: editingProduct.price,
        quantity_in_stock: String(editingProduct.quantity_in_stock),
      });
      return;
    }
    setForm(initialProductForm);
  }, [editingProduct]);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function submit(event) {
    event.preventDefault();
    onSubmit({
      name: form.name.trim(),
      sku: form.sku.trim(),
      price: form.price,
      quantity_in_stock: Number(form.quantity_in_stock),
    });
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <label>
        Product Name
        <input
          required
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
        />
      </label>
      <label>
        SKU/Code
        <input
          required
          value={form.sku}
          onChange={(event) => updateField('sku', event.target.value)}
        />
      </label>
      <label>
        Price
        <input
          required
          min="0.01"
          step="0.01"
          type="number"
          value={form.price}
          onChange={(event) => updateField('price', event.target.value)}
        />
      </label>
      <label>
        Quantity in Stock
        <input
          required
          min="0"
          step="1"
          type="number"
          value={form.quantity_in_stock}
          onChange={(event) => updateField('quantity_in_stock', event.target.value)}
        />
      </label>
      <div className="form-actions">
        <button className="primary-button" type="submit">
          {editingProduct ? <Save size={18} /> : <Plus size={18} />}
          {editingProduct ? 'Save Product' : 'Add Product'}
        </button>
        {editingProduct && (
          <button className="secondary-button" type="button" onClick={onCancel}>
            <X size={18} />
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

