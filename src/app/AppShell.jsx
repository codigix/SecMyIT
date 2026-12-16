import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import ReminderPopup from '../features/invoice-reminders/components/ReminderPopup';
import { useReminderFeed } from '../hooks/useReminderFeed';
import Header from './Header';
import Sidebar from './Sidebar';
import './appShell.css';

export default function AppShell() {
  const reminders = useReminderFeed();
  const [showReminders, setShowReminders] = useState(false);
  return (
    <div className="shell">
      <Sidebar badges={{ reminders: reminders.count }} />
      <div className="shell__body">
        <Header reminders={reminders.count} onBellClick={() => setShowReminders(true)} />
        <main className="shell__main">
          <Outlet />
        </main>
      </div>
      <ReminderPopup open={showReminders} urgent={reminders.urgent} onClose={() => setShowReminders(false)} />
    </div>
  );
}
