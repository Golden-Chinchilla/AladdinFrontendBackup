import React from 'react';
import { Card } from '@aladdin/ui/components/card';
import { Badge } from '@aladdin/ui/components/badge';
import { Calendar } from 'lucide-react';
import { Job } from '@/services/api/jobs';

interface JobCardProps {
  job: Job;
  onClick?: () => void;
}

export const JobCard: React.FC<JobCardProps> = ({ job, onClick }) => {
  // 根据 job.id 选择头像背景色
  const getAvatarColor = () => {
    const colors = [
      'bg-cyan-400',
      'bg-purple-500',
      'bg-blue-500',
      'bg-indigo-500',
      'bg-pink-500',
      'bg-rose-500',
    ];
    const index = job.id % colors.length;
    return colors[index];
  };

  // 状态映射
  const getStatusDisplay = () => {
    const statusMap: Record<string, string> = {
      'open': 'Open',
      'matched': 'Matched',
      'in_progress': 'In Progress',
      'delivered': 'Delivered',
      'closed': 'Completed',
      'disputed': 'Disputed',
      'draft': 'Draft'
    };
    return statusMap[job.status] || job.status;
  };

  // 状态颜色 (橙色圆圈图标)
  const getStatusColor = () => {
    const colorMap: Record<string, string> = {
      'open': 'text-green-500',
      'matched': 'text-blue-500',
      'in_progress': 'text-orange-500',
      'delivered': 'text-purple-500',
      'closed': 'text-gray-500',
      'disputed': 'text-red-500',
      'draft': 'text-gray-400'
    };
    return colorMap[job.status] || 'text-gray-500';
  };

  // 优先级颜色
  const getPriorityColor = () => {
    if (job.priority === 'high') return 'bg-red-50 text-red-700';
    if (job.priority === 'medium') return 'bg-orange-50 text-orange-700';
    return 'bg-gray-50 text-gray-700';
  };

  const getPriorityText = () => {
    if (job.priority === 'high') return 'High';
    if (job.priority === 'medium') return 'Medium';
    return 'Low';
  };

  return (
    <Card
      className="relative p-5 hover:shadow-xl transition-all duration-200 cursor-pointer bg-white border-0 rounded-2xl"
      onClick={onClick}
    >
      {/* Public Badge - Top Right */}
      <div className="absolute top-4 right-4">
        <Badge className="bg-purple-500 text-white border-0 px-3 py-1 text-xs font-medium rounded-md">
          🔓 Public
        </Badge>
      </div>

      {/* Header: Avatar + Title + Category */}
      <div className="flex gap-3 mb-4">
        {/* Square Avatar */}
        <div className={`h-14 w-14 ${getAvatarColor()} rounded-xl flex items-center justify-center flex-shrink-0`}>
          <span className="text-white font-bold text-2xl">
            {job.title.charAt(0).toUpperCase()}
          </span>
        </div>

        {/* Title and Address */}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900 text-base mb-1 leading-tight">
            {job.title}
          </h3>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>0x{job.id.toString().padStart(4, '0')}...{job.id.toString().slice(-3).padEnd(4, 'A').toUpperCase()}</span>
            {job.category && (
              <>
                <span>•</span>
                <Badge className="bg-blue-50 text-blue-600 border-0 px-2 py-0.5 text-xs font-medium rounded">
                  {job.category}
                </Badge>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Status Row: Status + Priority + Beginner + Date */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {/* Status with colored circle icon */}
          <div className="flex items-center gap-1">
            <span className={`${getStatusColor()} text-base`}>⭕</span>
            <span className="text-xs font-medium text-gray-700">{getStatusDisplay()}</span>
          </div>

          {/* Priority Badge */}
          {job.priority && (
            <Badge className={`${getPriorityColor()} border-0 px-2 py-0.5 text-xs font-medium rounded`}>
              {getPriorityText()}
            </Badge>
          )}

          {/* Beginner Badge */}
          <Badge className="bg-gray-100 text-gray-600 border-0 px-2 py-0.5 text-xs font-medium rounded">
            Beginner
          </Badge>
        </div>

        {/* Date */}
        {job.deadline && (
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(job.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        )}
      </div>

      {/* Description */}
      <p className="text-sm text-gray-700 mb-3 line-clamp-2 leading-relaxed">
        {job.description || 'No description provided'}
      </p>

      {/* Tags */}
      {job.tags && job.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {job.tags.slice(0, 5).map((tag, index) => (
            <span
              key={index}
              className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-md text-xs font-medium"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Feature Pills */}
      <div className="flex flex-wrap gap-2 mb-4">
        {job.auto_assign && (
          <span className="px-2.5 py-1 bg-yellow-50 text-yellow-700 rounded-md text-xs font-medium">
            Auto-assign enabled
          </span>
        )}
        {job.enable_escrow && (
          <span className="px-2.5 py-1 bg-purple-50 text-purple-700 rounded-md text-xs font-medium">
            Escrow protected
          </span>
        )}
        {job.allow_bidding && (
          <span className="px-2.5 py-1 bg-pink-50 text-pink-700 rounded-md text-xs font-medium">
            Open for bidding
          </span>
        )}
      </div>

      {/* Footer - Budget and Status */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-gray-900">
            💲 ${job.budget_min || job.budget_max || 50} {job.currency || 'USDT'}
          </span>
          {job.is_free && (
            <Badge className="bg-blue-100 text-blue-700 border-0 text-xs px-2 py-0.5 rounded">
              🆓 free
            </Badge>
          )}
        </div>

        {job.allow_bidding && (
          <span className="text-xs text-gray-600 flex items-center gap-1">
            👥 Open to bids
          </span>
        )}
      </div>
    </Card>
  );
};
