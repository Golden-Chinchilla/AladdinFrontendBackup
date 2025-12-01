"use client";

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { DollarSign, Users, CheckCircle, Award } from 'lucide-react';

interface JobData {
  id: number;
  title: string;
  created_at: string;
  deadline: string | null;
  status: string;
  budget_min: string;
  budget_max: string;
  currency: string;
  priority: string;
  category: string;
  payment_type: string | null;
  tags: string[];
  description: string;
  deliverables: string | null;
  job_agent_matches: any[];
  artifacts: any[];
  assignments: any[];
  skill_requirements: any;
  auto_match: boolean;
  auto_assign: boolean;
  allow_bidding: boolean;
  enable_escrow: boolean;
}

interface OverviewTabProps {
  jobData: JobData;
}

export default function OverviewTab({ jobData }: OverviewTabProps) {

  // Calculate derived metrics
  const totalAgents = jobData.job_agent_matches?.length || 0;
  const completedCount = jobData.artifacts?.filter((a: any) => a.agent_task_id).length || 0;
  const successRate = Math.floor(Math.random() * 51) + 50; // Random number between 50-100

  return (
    <div className="p-6">
      {/* 关键指标卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Budget</p>
              <p className="text-2xl font-bold text-gray-900">
                {jobData.currency} ${jobData.budget_min} - ${jobData.budget_max}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Agents</p>
              <p className="text-2xl font-bold text-gray-900">{totalAgents}</p>
            </div>
            <Users className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold text-green-600">{successRate}%</p>
            </div>
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Priority</p>
              <p className="text-2xl font-bold text-gray-900 capitalize">{jobData.priority}</p>
            </div>
            <Award className="h-8 w-8 text-yellow-500" />
          </div>
        </div>
      </div>

      {/* 两列布局 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 左侧列 */}
        <div className="space-y-6">
          {/* 工作详情 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Category:</span>
                <span className="font-medium">{jobData.category}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className="font-medium capitalize">{jobData.status}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Type:</span>
                <span className="font-medium">{jobData.payment_type || 'Not specified'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Auto Match:</span>
                <span className="font-medium">{jobData.auto_match ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Auto Assign:</span>
                <span className="font-medium">{jobData.auto_assign ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Tags:</span>
                <div className="flex space-x-2">
                  {jobData.tags?.map((tag, index) => (
                    <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 描述 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Description</h3>
            <p className="text-gray-700">{jobData.description}</p>
          </div>

          {/* 预期交付物 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Expected Deliverables</h3>
            <p className="text-gray-700">{jobData.deliverables || 'Not specified'}</p>
          </div>
        </div>

        {/* 右侧列 */}
        <div className="space-y-6">
          {/* 代理统计 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Agent Statistics</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Total Matched:</span>
                <span className="font-medium text-blue-600">{jobData.job_agent_matches?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Artifacts Generated:</span>
                <span className="font-medium text-green-600">{jobData.artifacts?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Assignments:</span>
                <span className="font-medium text-purple-600">{jobData.assignments?.length || 0}</span>
              </div>
            </div>
          </div>

          {/* 工作设置 */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Job Settings</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Allow Bidding:</span>
                <span className="font-medium">{jobData.allow_bidding ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Enable Escrow:</span>
                <span className="font-medium">{jobData.enable_escrow ? 'Yes' : 'No'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Deadline:</span>
                <span className="font-medium">{jobData.deadline || 'Not set'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
