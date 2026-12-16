import { Outlet } from 'react-router-dom';
import { useReminderCount } from '../hooks/useReminderCount';
import Header from './Header';
import Sidebar from './Sidebar';
import './appShell.css';

export default function AppShell() {
  const reminders = useReminderCount();
  return (
    <div className="shell">
      <Sidebar badges={{ reminders }} />
      <div className="shell__body">
        <Header reminders={reminders} />
        <main className="shell__main">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
