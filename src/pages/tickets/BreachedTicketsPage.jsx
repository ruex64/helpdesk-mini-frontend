import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AlertTriangle, Clock, ArrowLeft } from 'lucide-react';
import { ticketsAPI } from '../../services/api';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { 
  formatRelativeTime, 
  getStatusColor, 
  getStatusText, 
  getPriorityColor, 
  getPriorityText 
} from '../../utils/helpers';

export const BreachedTicketsPage = () => {
  const [tickets, setTickets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBreachedTickets = async () => {
      try {
        setIsLoading(true);
        const response = await ticketsAPI.getBreached();
        setTickets(response.data.tickets || []);
      } catch (error) {
        console.error('Error fetching breached tickets:', error);
        toast.error('Failed to load breached tickets');
      } finally {
        setIsLoading(false);
      }
    };

    fetchBreachedTickets();
  }, []);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <Link
          to="/dashboard"
          className="inline-flex items-center text-gray-600 hover:text-black mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Link>
        <div className="flex items-center space-x-3">
          <AlertTriangle className="w-8 h-8 text-red-600" />
          <div>
            <h1 className="text-3xl font-bold text-black">SLA Breached Tickets</h1>
            <p className="text-gray-600 mt-1">
              Tickets that have exceeded their response or resolution deadlines
            </p>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Breached</p>
              <p className="text-2xl font-bold text-red-600">{tickets.length}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Response Breached</p>
              <p className="text-2xl font-bold text-orange-600">
                {tickets.filter(t => t.sla?.responseBreached).length}
              </p>
            </div>
            <Clock className="w-8 h-8 text-orange-600" />
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolution Breached</p>
              <p className="text-2xl font-bold text-red-600">
                {tickets.filter(t => t.sla?.resolutionBreached).length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="bg-white rounded-lg border border-gray-200">
        {tickets.length > 0 ? (
          <div className="divide-y divide-gray-200">
            {tickets.map((ticket) => (
              <Link
                key={ticket._id}
                to={`/tickets/${ticket._id}`}
                className="block p-6 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Header */}
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium ${getStatusColor(ticket.status)}`}>
                        <span>{getStatusText(ticket.status)}</span>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                        {getPriorityText(ticket.priority)}
                      </div>
                      <div className="flex items-center space-x-1 px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800">
                        <AlertTriangle className="w-3 h-3" />
                        <span>SLA Breach</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-medium text-black">
                      {ticket.title}
                    </h3>

                    {/* Description */}
                    <p className="mt-1 text-gray-600 text-sm line-clamp-2">
                      {ticket.description}
                    </p>

                    {/* Meta */}
                    <div className="mt-3 flex items-center space-x-4 text-sm text-gray-500">
                      <span>#{ticket._id.slice(-8)}</span>
                      <span>Created {formatRelativeTime(ticket.createdAt)}</span>
                      {ticket.assignedTo && (
                        <span>Assigned to {ticket.assignedTo.name}</span>
                      )}
                    </div>

                    {/* SLA Details */}
                    <div className="mt-3 flex items-center space-x-4 text-xs">
                      {ticket.sla?.responseBreached && !ticket.sla?.respondedAt && (
                        <div className="flex items-center space-x-1 text-red-600">
                          <Clock className="w-3 h-3" />
                          <span>
                            Response overdue by {formatRelativeTime(ticket.sla.responseDeadline)}
                          </span>
                        </div>
                      )}
                      {ticket.sla?.resolutionBreached && !ticket.sla?.resolvedAt && (
                        <div className="flex items-center space-x-1 text-red-600">
                          <AlertTriangle className="w-3 h-3" />
                          <span>
                            Resolution overdue by {formatRelativeTime(ticket.sla.resolutionDeadline)}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-12 text-center">
            <AlertTriangle className="w-12 h-12 mx-auto text-green-500 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No SLA Breaches
            </h3>
            <p className="text-gray-500">
              Great job! All tickets are within their SLA deadlines.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
