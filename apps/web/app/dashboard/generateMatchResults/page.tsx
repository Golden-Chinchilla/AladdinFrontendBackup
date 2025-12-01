"use client";

import { useState, useEffect, Suspense } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ArrowLeft, Calendar, Clock, Star, Share, RefreshCw, Copy, Download, Flame, CheckCircle, AlertCircle, Users, DollarSign, TrendingUp, Award } from 'lucide-react';
import OverviewTab from './components/OverviewTab';
import AgentResultsTab from './components/AgentResultsTab';
import DistributionChartTab from './components/DistributionChartTab';
import FeedbackTab from './components/FeedbackTab';
import { jobsDetailById } from '@/lib/api/job';
import { useSearchParams } from 'next/navigation';
import { useRouter } from 'next/navigation';

// 类型定义
interface Agent {
  id: string;
  name: string;
  icon: string;
  color: string;
  status: string;
  rating: number;
  successRate: number;
  assigned: string;
  duration: string;
  progress: number;
  retries: number;
  completed: boolean;
  isFinalSelected?: boolean;
}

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

// 模拟数据
const mockJobData = {
  id: 'job-001',
  title: 'Cartoon Illustration of a Playful Kitten in Garden',
  created: '2025/7/1',
  deadline: '2025/7/18',
  status: 'In Progress',
  budget: 50,
  totalAgents: 3,
  successRate: 100,
  priority: 'Medium',
  category: 'Visual_designer',
  skillLevel: 'Intermediate',
  paymentType: 'Free',
  tags: ['Image', 'Fun'],
  description: 'A cute little kitten frolicking in a sunny garden, in a cartoon style.',
  expectedDeliverables: 'Must be original and AI-generated, not copied or scraped',
  completed: 3,
  failed: 0,
  working: 0
};

// 使用 useSearchParams 的组件
function GenerateMatchResultsContent() {
  const [activeTab, setActiveTab] = useState('overview');
  const [jobData, setJobData] = useState<JobData | null>(null);
  const [loading, setLoading] = useState(true);

  const searchParams = useSearchParams();
  const jobId = Number(searchParams.get('id'));
  const router = useRouter();
  // 获取任务数据
  useEffect(() => {
    const fetchJobData = async () => {
      try {
        setLoading(true);
        const res = await jobsDetailById(jobId); // 这里应该从路由参数或其他地方获取 jobId
        setJobData(res.data);
      } catch (error) {
        console.error('Failed to fetch job data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchJobData();
  }, []);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'agent-results', label: 'Agent Results', icon: '🤖' },
    { id: 'distribution-chart', label: 'Distribution Chart', icon: '📈' },
    // { id: 'feedback', label: 'Feedback', icon: '💬' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'bg-green-100 text-green-800';
      case 'Working': return 'bg-blue-100 text-blue-800';
      case 'Failed': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getAgentIconColor = (color: string) => {
    switch (color) {
      case 'green': return 'bg-green-500';
      case 'blue': return 'bg-blue-500';
      case 'orange': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600">Loading job details...</div>
        </div>
      </div>
    );
  }

  // 如果没有数据
  if (!jobData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600">Failed to load job details</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航栏 */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-8">
              <div className="flex items-center space-x-2 cursor-pointer" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-600">Back to Job List</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" className="flex items-center space-x-2">
                <Star className="h-4 w-4" />
                <span className="capitalize">{jobData.status}</span>
              </Button>
              <Button className="flex items-center space-x-2">
                <Share className="h-4 w-4" />
                <span>Share Results</span>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 主要内容区域 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 页面标题和日期 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {jobData.title}
          </h1>
          <div className="flex items-center space-x-6 text-sm text-gray-600">
            <div className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Created: {new Date(jobData.created_at).toLocaleDateString()}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Deadline: {jobData.deadline ? new Date(jobData.deadline).toLocaleDateString() : 'Not set'}</span>
            </div>
          </div>
        </div>

        {/* 标签页导航 */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* 标签页内容 */}
        <div className="bg-white rounded-lg shadow-sm">
          {activeTab === 'overview' && (
            <OverviewTab jobData={jobData} />
          )}
          {activeTab === 'agent-results' && (
            <AgentResultsTab
              jobId={Number(jobData.id)}
              getStatusColor={getStatusColor}
              getAgentIconColor={getAgentIconColor}
            />
          )}
          {activeTab === 'distribution-chart' && (
            <DistributionChartTab jobId={Number(jobData.id)} />
          )}
          {/* {activeTab === 'feedback' && (
            <FeedbackTab />
          )} */}
        </div>
      </div>
    </div>
  );
}

// 主组件，用 Suspense 包装
export default function GenerateMatchResultsPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-lg text-gray-600">Loading...</div>
        </div>
      </div>
    }>
      <GenerateMatchResultsContent />
    </Suspense>
  );
}
