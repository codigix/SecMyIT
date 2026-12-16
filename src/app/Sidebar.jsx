import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';
import { MASTER_DATA, NAV, SETTINGS } from './navigation';
import { SidebarGroup, SidebarLink } from './SidebarItems';
import './sidebar.css';

export default function Sidebar({ badges = {} }) {
  return (
    <aside className="sidebar">
      <Link to="/" className="sidebar__brand">
        <img src="/logo.png" alt="SecMyIT" className="sidebar__logo" />
        <div className="sidebar__brand-text">
          <strong>SecMyIT</strong>
          <small>Account Management ERP</small>
        </div>
      </Link>

      <nav className="sidebar__nav">
        {NAV.map((item) => (item.children ? <SidebarGroup key={item.key} item={item} badges={badges} /> : <SidebarLink key={item.key} item={item} count={badges[item.badge] || 0} />))}

        <span className="sidebar__label">Master Data</span>
        {MASTER_DATA.map((item) => (
          <SidebarLink key={item.key} item={item} />
        ))}

        <div className="sidebar__divider" />
        <SidebarLink item={SETTINGS} />
      </nav>

      <div className="sidebar__promo">
        <span className="sidebar__promo-icon"><Icon name="chart" size={20} /></span>
        <strong>Bill every milestone on time</strong>
        <Link to="/sales/customer-po/new" className="sidebar__promo-btn">
          New PO <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    </aside>
  );
}
