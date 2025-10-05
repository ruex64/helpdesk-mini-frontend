import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { 
  ArrowLeft, 
  MessageCircle, 
  Clock, 
  User,
  Calendar,
  Tag,
  AlertTriangle
} from 'lucide-react';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { ticketsAPI } from '../../services/api';
import { 
  formatRelativeTime, 
  formatFullDate, 
  getStatusColor, 
  getStatusText, 
  getStatusIcon, 
  getPriorityColor, 
  getPriorityText 
} from '../../utils/helpers';
import { useAuth } from '../../contexts/AuthContext';

export const TicketDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [comments, setComments] = useState([]);
  const [timeline, setTimeline] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  useEffect(() => {
    const fetchTicketDetails = async () => {
      try {
        setIsLoading(true);
        const response = await ticketsAPI.getTicket(id);
        const data = response.data;
        setTicket(data.ticket);
        setComments(data.comments || []);
        setTimeline(data.timeline || []);
      } catch (error) {
        console.error('Error fetching ticket:', error);
        toast.error('Failed to load ticket details');
        navigate('/tickets');
      } finally {
        setIsLoading(false);
      }
    };

    fetchTicketDetails();
  }, [id, navigate]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setIsSubmittingComment(true);
    try {
      const response = await ticketsAPI.addComment(id, { content: newComment });
      const newCommentData = response.data.comment;
      
      // Add new comment to the list
      setComments(prev => [...prev, newCommentData]);
      
      // Refresh ticket to get updated timeline
      const ticketResponse = await ticketsAPI.getTicket(id);
      setTimeline(ticketResponse.data.timeline || []);
      
      toast.success('Comment added successfully!');
      setNewComment('');
    } catch (error) {
      console.error('Error submitting comment:', error);
      toast.error('Failed to add comment. Please try again.');
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleStatusChange = async (newStatus) => {
    if (!ticket) return;
    
    try {
      const response = await ticketsAPI.changeStatus(id, newStatus);
      
      setTicket(response.data.ticket);
      toast.success(`Ticket status updated to ${getStatusText(newStatus)}`);
      
      // Refresh timeline
      const timelineResponse = await ticketsAPI.getTicket(id);
      setTimeline(timelineResponse.data.timeline || []);
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('Failed to update ticket status');
    }
  };

  const handleAssignmentChange = async (userId) => {
    if (!ticket) return;
    
    try {
      const response = await ticketsAPI.assignTicket(id, userId);
      
      setTicket(response.data.ticket);
      toast.success('Assignment updated successfully');
      
      // Refresh timeline
      const timelineResponse = await ticketsAPI.getTicket(id);
      setTimeline(timelineResponse.data.timeline || []);
    } catch (error) {
      console.error('Error updating assignment:', error);
      toast.error('Failed to update assignment');
    }
  };

  const handlePriorityChange = async (newPriority) => {
    if (!ticket) return;
    
    try {
      const response = await ticketsAPI.changePriority(id, newPriority);
      
      setTicket(response.data.ticket);
      toast.success(`Priority updated to ${getPriorityText(newPriority)} (SLA recomputed)`);
      
      // Refresh timeline
      const timelineResponse = await ticketsAPI.getTicket(id);
      setTimeline(timelineResponse.data.timeline || []);
    } catch (error) {
      console.error('Error updating priority:', error);
      toast.error('Failed to update priority');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Ticket not found</h2>
        <p className="mt-2 text-gray-600">The ticket you're looking for doesn't exist.</p>
        <button
          onClick={() => navigate('/tickets')}
          className="mt-4 inline-flex items-center px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tickets
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <button
          onClick={() => navigate('/tickets')}
          className="inline-flex items-center text-gray-600 hover:text-black mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Tickets
        </button>
        
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-black">{ticket.title}</h1>
            <div className="mt-2 flex items-center space-x-4">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                {getStatusIcon(ticket.status)}
                <span className="ml-1">{getStatusText(ticket.status)}</span>
              </span>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(ticket.priority)}`}>
                {getPriorityText(ticket.priority)}
              </span>
              <span className="text-gray-500 text-sm">#{ticket._id.slice(-8)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-medium text-black mb-4">Description</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
          </div>

          {/* Comments */}
          <div className="bg-white rounded-lg border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-medium text-black flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                Comments ({comments.length})
              </h2>
            </div>
            
            {/* Comments list */}
            <div className="divide-y divide-gray-200">
              {comments.length > 0 ? (
                comments.map((comment) => (
                  <div key={comment._id} className="p-6">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0">
                        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-4 h-4 text-gray-600" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center space-x-2">
                          <span className="font-medium text-black">{comment.author.name}</span>
                          <span className="text-sm text-gray-500">{formatRelativeTime(comment.createdAt)}</span>
                        </div>
                        <p className="mt-1 text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-gray-500">
                  <MessageCircle className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>No comments yet</p>
                </div>
              )}
            </div>

            {/* Add comment form */}
            <form onSubmit={handleCommentSubmit} className="p-6 border-t border-gray-200">
              <div className="space-y-4">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Add a comment..."
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent resize-vertical"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={!newComment.trim() || isSubmittingComment}
                    className="inline-flex items-center px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSubmittingComment ? (
                      <>
                        <LoadingSpinner size="sm" className="mr-2" />
                        Adding...
                      </>
                    ) : (
                      'Add Comment'
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status and Assignment Controls - Agent/Admin Only */}
          {(user.role === 'agent' || user.role === 'admin') && (
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h3 className="text-lg font-medium text-black mb-4">Actions</h3>
              <div className="space-y-4">
                {/* Status Change */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Update Status
                  </label>
                  <select
                    value={ticket.status}
                    onChange={(e) => handleStatusChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="pending">Pending</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
                
                {/* Priority Change */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Update Priority
                  </label>
                  <select
                    value={ticket.priority}
                    onChange={(e) => handlePriorityChange(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                  <p className="mt-1 text-xs text-gray-500">Changing priority will recompute SLA deadlines</p>
                </div>
                
                {/* Assignment - Admin only or self-assignment for agents */}
                {user.role === 'admin' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Assign To
                    </label>
                    <select
                      value={ticket.assignedTo?._id || ''}
                      onChange={(e) => handleAssignmentChange(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent"
                    >
                      <option value="">Unassigned</option>
                      {/* TODO: Fetch and populate agents list */}
                    </select>
                  </div>
                )}
                
                {user.role === 'agent' && !ticket.assignedTo && (
                  <button
                    onClick={() => handleAssignmentChange(user._id)}
                    className="w-full px-4 py-2 bg-black text-white text-sm font-medium rounded-md hover:bg-gray-800 transition-colors"
                  >
                    Assign to Me
                  </button>
                )}
              </div>
            </div>
          )}
          
          {/* Ticket Info */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-black mb-4">Ticket Information</h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-center space-x-2">
                <User className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="font-medium">Created by</p>
                  <p className="text-gray-600">{ticket.createdBy.name}</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Calendar className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="font-medium">Created</p>
                  <p className="text-gray-600">{formatFullDate(ticket.createdAt)}</p>
                </div>
              </div>
              
              {ticket.assignedTo && (
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-400" />
                  <div>
                    <p className="font-medium">Assigned to</p>
                    <p className="text-gray-600">{ticket.assignedTo.name}</p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-2">
                <Tag className="w-4 h-4 text-gray-400" />
                <div>
                  <p className="font-medium">Category</p>
                  <p className="text-gray-600 capitalize">{ticket.category.replace('_', ' ')}</p>
                </div>
              </div>
            </div>
          </div>

          {/* SLA Info */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-black mb-4 flex items-center">
              <Clock className="w-5 h-5 mr-2" />
              SLA Status
            </h3>
            <div className="space-y-3 text-sm">
              {ticket.sla && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Response Deadline</span>
                    <span className={`font-medium ${ticket.sla.responseBreached ? 'text-red-600' : 'text-green-600'}`}>
                      {ticket.sla.responseBreached ? 'Breached' : ticket.sla.respondedAt ? 'Met' : formatRelativeTime(ticket.sla.responseDeadline)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Resolution Deadline</span>
                    <span className={`font-medium ${ticket.sla.resolutionBreached ? 'text-red-600' : ticket.sla.resolvedAt ? 'text-green-600' : 'text-orange-600'}`}>
                      {ticket.sla.resolutionBreached ? 'Breached' : ticket.sla.resolvedAt ? 'Met' : formatRelativeTime(ticket.sla.resolutionDeadline)}
                    </span>
                  </div>
                  {(ticket.sla.responseBreached || ticket.sla.resolutionBreached) && (
                    <div className="flex items-start space-x-2 p-2 bg-red-50 rounded">
                      <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5" />
                      <p className="text-xs text-red-800">
                        This ticket has breached SLA deadlines
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h3 className="text-lg font-medium text-black mb-4">Activity Timeline</h3>
            {timeline.length > 0 ? (
              <div className="space-y-3">
                {timeline.map((item) => (
                  <div key={item._id} className="flex items-start space-x-3">
                    <div className="flex-shrink-0 w-2 h-2 bg-gray-400 rounded-full mt-2"></div>
                    <div className="flex-1 text-sm">
                      <p className="text-gray-900">{item.description}</p>
                      <p className="text-gray-500 text-xs">{formatRelativeTime(item.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-sm">No activity yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};