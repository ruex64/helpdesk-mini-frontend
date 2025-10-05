import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  Ticket, 
  Plus, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Users
} from 'lucide-react';
import { ticketsAPI } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    open: 0,
    in_progress: 0,
    resolved: 0,
    total: 0,
    assigned: 0, // For agents
    breached: 0, // For agents
    pendingResponse: 0 // For agents
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setIsLoading(true);
        
        // For agents/admins, use the dedicated dashboard endpoint
        if (user.role === 'agent' || user.role === 'admin') {
          const dashboardRes = await ticketsAPI.getAgentDashboard();
          console.log('Dashboard response:', dashboardRes.data);
          console.log('Stats object:', dashboardRes.data.stats);
          const statsData = dashboardRes.data.stats;
          const newStats = {
            assigned: statsData.assignedToMe || 0,
            in_progress: statsData.inProgress || 0,
            resolved: statsData.resolvedToday || 0,
            breached: statsData.breached || 0,
            pendingResponse: statsData.pendingResponse || 0
          };
          console.log('Setting stats to:', newStats);
          setStats(newStats);
        } else {
          // For regular users, fetch tickets with different status filters
          const [openRes, inProgressRes, resolvedRes] = await Promise.all([
            ticketsAPI.getTickets({ status: 'open', limit: 0 }),
            ticketsAPI.getTickets({ status: 'in_progress', limit: 0 }),
            ticketsAPI.getTickets({ status: 'resolved', limit: 0 })
          ]);
          
          setStats({
            open: openRes.data.pagination.total,
            in_progress: inProgressRes.data.pagination.total,
            resolved: resolvedRes.data.pagination.total
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
        toast.error('Failed to load dashboard statistics');
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [user]);

  const quickActions = user.role === 'user' ? [
    {
      title: 'Create New Ticket',
      description: 'Report an issue or request help',
      icon: Plus,
      to: '/tickets/new',
      color: 'bg-gray-900 text-white hover:bg-black hover:text-white'
    },
    {
      title: 'View All Tickets',
      description: 'Browse and manage tickets',
      icon: Ticket,
      to: '/tickets',
      color: 'bg-gray-100 text-gray-800 hover:bg-gray-200'
    }
  ] : [
    {
      title: 'All Tickets',
      description: 'View and manage all tickets',
      icon: Ticket,
      to: '/tickets',
      color: 'bg-gray-100 text-gray-800 hover:bg-gray-200'
    },
    {
      title: 'My Assignments',
      description: 'Tickets assigned to you',
      icon: Users,
      to: `/tickets?assignedTo=${user._id}`,
      color: 'bg-gray-100 text-gray-800 hover:bg-gray-200'
    },
    {
      title: 'SLA Breached',
      description: 'Tickets exceeding deadlines',
      icon: AlertTriangle,
      to: '/tickets/breached',
      color: 'bg-red-50 text-red-800 hover:bg-red-100'
    }
  ];

  const statsDisplay = (user.role === 'agent' || user.role === 'admin') ? [
    {
      title: 'Assigned to Me',
      value: stats.assigned,
      icon: Users,
      color: 'text-blue-600',
      link: null
    },
    {
      title: 'In Progress',
      value: stats.in_progress,
      icon: Clock,
      color: 'text-orange-600',
      link: null
    },
    {
      title: 'SLA Breached',
      value: stats.breached,
      icon: AlertTriangle,
      color: 'text-red-600',
      link: '/tickets/breached'
    }
  ] : [
    {
      title: 'Open Tickets',
      value: stats.open,
      icon: Clock,
      color: 'text-gray-600'
    },
    {
      title: 'In Progress',
      value: stats.in_progress,
      icon: AlertTriangle,
      color: 'text-orange-600'
    },
    {
      title: 'Resolved',
      value: stats.resolved,
      icon: CheckCircle,
      color: 'text-green-600'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-black">
          Welcome back, {user?.name}
        </h1>
        <p className="mt-2 text-gray-600">
          Here's what's happening with your tickets today.
        </p>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-semibold text-black mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {quickActions.map((action) => {
            const IconComponent = action.icon;
            const isDarkBg = action.color.includes('bg-gray-900') || action.color.includes('bg-black');
            return (
              <Link
                key={action.title}
                to={action.to}
                className={`p-6 rounded-lg border border-gray-200 transition-all duration-200 hover:shadow-md ${action.color}`}
              >
                <div className="flex items-start space-x-4">
                  <IconComponent className={`w-6 h-6 mt-1 flex-shrink-0 ${isDarkBg ? 'text-white' : ''}`} />
                  <div>
                    <h3 className={`font-semibold ${isDarkBg ? 'text-white' : ''}`}>{action.title}</h3>
                    <p className={`text-sm mt-1 ${isDarkBg ? 'text-white opacity-90' : 'opacity-80'}`}>{action.description}</p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <h2 className="text-xl font-semibold text-black mb-4">Recent Activity</h2>
        <div className="bg-white rounded-lg border border-gray-200">
          <div className="p-6 text-center text-gray-500">
            <Clock className="w-12 h-12 mx-auto mb-4 text-gray-400" />
            <p>No recent activity to display.</p>
            <p className="text-sm mt-1">
              Your ticket activity will appear here once you start using the system.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};