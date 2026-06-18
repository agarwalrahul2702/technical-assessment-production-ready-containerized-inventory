import { Boxes, RefreshCw } from 'lucide-react';
import { tabs } from '../constants.js';

export default function AppLayout({ activeTab, activeLabel, loading, onRefresh, onTabChange, children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <Boxes size={28} />
          <span>Inventory</span>
        </div>
        <nav>
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                className={activeTab === tab.id ? 'active' : ''}
                type="button"
                onClick={() => onTabChange(tab.id)}
              >
                <Icon size={19} />
                {tab.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <h1>{activeLabel}</h1>
          <button className="secondary-button" type="button" onClick={onRefresh} disabled={loading}>
            {loading ? <RefreshCw className="spin" size={18} /> : <RefreshCw size={18} />}
            Refresh
          </button>
        </header>
        {children}
      </main>
    </div>
  );
}

