import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Ticket, 
  Plus, 
  Users,
  AlertTriangle 
} from 'lucide-react';

export const Sidebar = () => {
  const { user } = useAuth();
  
  const navItems = [
    {
      to: '/dashboard',
      icon: LayoutDashboard,
      label: 'Dashboard',
      roles: ['user', 'agent', 'admin']
    },
    {
      to: '/tickets',
      icon: Ticket,
      label: 'Tickets',
      roles: ['user', 'agent', 'admin']
    },
    {
      to: '/tickets/new',
      icon: Plus,
      label: 'New Ticket',
      roles: ['user', 'agent', 'admin']
    },
    {
      to: '/tickets/breached',
      icon: AlertTriangle,
      label: 'SLA Breached',
      roles: ['agent', 'admin']
    },
    {
      to: '/users',
      icon: Users,
      label: 'Users',
      roles: ['admin']
    }
  ];

  const filteredNavItems = navItems.filter(item => 
    item.roles.includes(user?.role)
  );

  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen">
      <nav className="p-4 space-y-2">
        {filteredNavItems.map((item) => {
          const IconComponent = item.icon;
          
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/tickets' || item.to === '/dashboard'}
              className={({ isActive }) =>
                `sidebar-nav-link ${isActive ? 'active' : ''}`
              }
            >
              <IconComponent />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};