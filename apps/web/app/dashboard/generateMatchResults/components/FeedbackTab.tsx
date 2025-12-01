"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, ThumbsUp, ThumbsDown, MessageCircle, Send, User, Clock } from 'lucide-react';

interface Feedback {
  id: string;
  user: string;
  rating: number;
  comment: string;
  timestamp: string;
  helpful: number;
  notHelpful: number;
}

export default function FeedbackTab() {
  const [newComment, setNewComment] = useState('');
  const [rating, setRating] = useState(0);

  const mockFeedbacks: Feedback[] = [
    {
      id: '1',
      user: 'Alice Johnson',
      rating: 5,
      comment: 'Excellent work! The cartoon kitten illustration perfectly captures the playful and cute nature described in the job requirements. The garden setting is beautifully rendered with vibrant colors.',
      timestamp: '2025-07-15 14:30',
      helpful: 12,
      notHelpful: 1
    },
    {
      id: '2',
      user: 'Bob Smith',
      rating: 4,
      comment: 'Great quality illustration. The kitten looks adorable and the garden background is well-designed. Minor suggestion: could add more dynamic poses for the kitten.',
      timestamp: '2025-07-15 16:45',
      helpful: 8,
      notHelpful: 2
    },
    {
      id: '3',
      user: 'Carol Davis',
      rating: 5,
      comment: 'Perfect match for the job description! The cartoon style is exactly what was requested, and the composition is very appealing. Highly recommend this agent.',
      timestamp: '2025-07-16 09:15',
      helpful: 15,
      notHelpful: 0
    }
  ];

  const handleSubmitFeedback = () => {
    if (newComment.trim() && rating > 0) {
      // 这里可以添加提交反馈的逻辑
      console.log('New feedback:', { rating, comment: newComment });
      setNewComment('');
      setRating(0);
    }
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && setRating(star)}
            className={`${
              interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'
            } transition-transform`}
          >
            <Star
              className={`w-5 h-5 ${
                star <= rating
                  ? 'text-yellow-400 fill-current'
                  : 'text-gray-300'
              }`}
            />
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="p-6">
      {/* 标题和统计 */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Feedback & Reviews</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Star className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-blue-800">Average Rating</span>
            </div>
            <div className="text-2xl font-bold text-blue-900">4.7/5.0</div>
            <div className="text-sm text-blue-700">Based on 3 reviews</div>
          </div>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <ThumbsUp className="w-5 h-5 text-green-600" />
              <span className="font-semibold text-green-800">Helpful Reviews</span>
            </div>
            <div className="text-2xl font-bold text-green-900">35</div>
            <div className="text-sm text-green-700">Positive feedback</div>
          </div>
          
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <MessageCircle className="w-5 h-5 text-orange-600" />
              <span className="font-semibold text-orange-800">Total Comments</span>
            </div>
            <div className="text-2xl font-bold text-orange-900">{mockFeedbacks.length}</div>
            <div className="text-sm text-orange-700">User feedback</div>
          </div>
        </div>
      </div>

      {/* 添加反馈表单 */}
      <div className="bg-white border border-gray-200 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Your Feedback</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Rate this job result
            </label>
            {renderStars(rating, true)}
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Your comment
            </label>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Share your thoughts about this job result..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              rows={4}
            />
          </div>
          
          <div className="flex justify-end">
            <Button 
              onClick={handleSubmitFeedback}
              disabled={!newComment.trim() || rating === 0}
              className="flex items-center space-x-2"
            >
              <Send className="w-4 h-4" />
              <span>Submit Feedback</span>
            </Button>
          </div>
        </div>
      </div>

      {/* 反馈列表 */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-gray-900">Recent Feedback</h3>
        
        {mockFeedbacks.map((feedback) => (
          <div key={feedback.id} className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                  {feedback.user.charAt(0)}
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{feedback.user}</h4>
                  <div className="flex items-center space-x-2">
                    {renderStars(feedback.rating)}
                    <span className="text-sm text-gray-500">{feedback.rating}/5</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <Clock className="w-4 h-4" />
                <span>{feedback.timestamp}</span>
              </div>
            </div>
            
            <p className="text-gray-700 mb-4">{feedback.comment}</p>
            
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button className="flex items-center space-x-1 text-green-600 hover:text-green-700">
                  <ThumbsUp className="w-4 h-4" />
                  <span className="text-sm">Helpful ({feedback.helpful})</span>
                </button>
                <button className="flex items-center space-x-1 text-red-600 hover:text-red-700">
                  <ThumbsDown className="w-4 h-4" />
                  <span className="text-sm">Not helpful ({feedback.notHelpful})</span>
                </button>
              </div>
              
              <div className="flex items-center space-x-2">
                <Badge variant="secondary" className="bg-green-100 text-green-800">
                  Verified
                </Badge>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 空状态（如果没有反馈） */}
      {mockFeedbacks.length === 0 && (
        <div className="text-center py-12">
          <MessageCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No feedback yet</h3>
          <p className="text-gray-600">Be the first to share your thoughts about this job result.</p>
        </div>
      )}
    </div>
  );
}
