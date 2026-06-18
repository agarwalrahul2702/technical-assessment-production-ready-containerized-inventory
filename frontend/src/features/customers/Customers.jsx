import { Trash2 } from 'lucide-react';
import CustomerForm from './CustomerForm.jsx';

export default function Customers({ customers, onCreate, onDelete }) {
  return (
    <section className="view">
      <div className="panel">
        <div className="panel-heading">
          <h2>Add Customer</h2>
        </div>
        <CustomerForm onSubmit={onCreate} />
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>Customer List</h2>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.full_name}</td>
                  <td>{customer.email}</td>
                  <td>{customer.phone}</td>
                  <td>
                    <button
                      className="danger-button compact"
                      type="button"
                      onClick={() => onDelete(customer.id)}
                    >
                      <Trash2 size={16} />
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr>
                  <td colSpan="4" className="empty-cell">
                    No customers found.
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

