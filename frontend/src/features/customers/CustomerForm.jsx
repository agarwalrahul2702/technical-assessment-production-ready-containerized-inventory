import { useState } from 'react';
import { Plus } from 'lucide-react';

const initialCustomerForm = {
  full_name: '',
  email: '',
  phone: '',
};

export default function CustomerForm({ onSubmit }) {
  const [form, setForm] = useState(initialCustomerForm);

  function updateField(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    await onSubmit({
      full_name: form.full_name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
    });
    setForm(initialCustomerForm);
  }

  return (
    <form className="form-grid" onSubmit={submit}>
      <label>
        Full Name
        <input
          required
          value={form.full_name}
          onChange={(event) => updateField('full_name', event.target.value)}
        />
      </label>
      <label>
        Email Address
        <input
          required
          type="email"
          value={form.email}
          onChange={(event) => updateField('email', event.target.value)}
        />
      </label>
      <label>
        Phone Number
        <input
          required
          value={form.phone}
          onChange={(event) => updateField('phone', event.target.value)}
        />
      </label>
      <div className="form-actions">
        <button className="primary-button" type="submit">
          <Plus size={18} />
          Add Customer
        </button>
      </div>
    </form>
  );
}

