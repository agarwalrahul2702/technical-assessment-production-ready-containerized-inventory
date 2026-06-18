export default function Dashboard({ products, customers, orders }) {
  const lowStockProducts = products.filter((product) => product.quantity_in_stock <= 5);

  return (
    <section className="view">
      <div className="summary-grid">
        <div className="summary-item">
          <span>Total Products</span>
          <strong>{products.length}</strong>
        </div>
        <div className="summary-item">
          <span>Total Customers</span>
          <strong>{customers.length}</strong>
        </div>
        <div className="summary-item">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
        </div>
        <div className="summary-item warning">
          <span>Low Stock Products</span>
          <strong>{lowStockProducts.length}</strong>
        </div>
      </div>

      <div className="panel">
        <div className="panel-heading">
          <h2>Low Stock Products</h2>
        </div>
        {lowStockProducts.length === 0 ? (
          <p className="empty-state">No low stock products.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>SKU</th>
                  <th>Stock</th>
                </tr>
              </thead>
              <tbody>
                {lowStockProducts.map((product) => (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td>{product.sku}</td>
                    <td>{product.quantity_in_stock}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

