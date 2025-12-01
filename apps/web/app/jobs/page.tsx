'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Button } from '@aladdin/ui/components/button';
import { Input } from '@aladdin/ui/components/input';
import { JobCard } from '@/components/jobs/job-card';
import { jobsService, Job } from '@/services/api/jobs';
import { Search, Plus, Clipboard, Clock, Zap, CheckCircle, Loader2, FileText } from 'lucide-react';
import { Skeleton } from '@aladdin/ui/components/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@aladdin/ui/components/select';

const categories = [
  'All Categories',
  'Personal Assistant',
  'Visual Designer',
  'Marketing Expert',
  'BioTech Analyst',
  'Financial Analyst',
  'Mathematician',
  'Prediction Market Analyst',
  'Software'
];

const statusOptions = ['All Status', 'Open', 'In Progress', 'Completed', 'Matched', 'Delivered', 'Disputed'];

export default function JobsPage() {
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [stats, setStats] = useState({
    totalTasks: 10,
    open: 10,
    inProgress: 0,
    completed: 0
  });

  const [pagination, setPagination] = useState({
    currentPage: 1,
    pageSize: 6,
    hasMore: true
  });

  useEffect(() => {
    setJobs([]);
    setStats({
      totalTasks: 0,
      open: 0,
      inProgress: 0,
      completed: 0
    });
    setPagination(prev => ({ ...prev, currentPage: 1, hasMore: true }));
    loadJobs(1);
  }, [selectedCategory, statusFilter]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadJobs = async (page?: number) => {
    try {
      const currentPage = page !== undefined ? page : pagination.currentPage;

      if (currentPage === 1) setInitialLoading(true);
      else setIsLoadingMore(true);

      const response = await jobsService.getJobs({
        category: selectedCategory === 'All Categories' ? undefined : selectedCategory,
        status: statusFilter === 'All Status' ? undefined : statusFilter,
        page: currentPage,
        limit: pagination.pageSize
      });

      if (currentPage === 1) {
        setJobs(response.data);
      } else {
        setJobs(prev => [...prev, ...response.data]);
      }

      const open = response.data.filter(j => j.status === 'open').length;
      const inProgress = response.data.filter(j => j.status === 'in_progress').length;
      const completed = response.data.filter(j => j.status === 'closed').length;

      if (currentPage === 1) {
        setStats({
          totalTasks: response.total,
          open: open,
          inProgress: inProgress,
          completed: completed
        });
      } else {
        setStats(prev => ({
          totalTasks: response.total,
          open: prev.open + open,
          inProgress: prev.inProgress + inProgress,
          completed: prev.completed + completed
        }));
      }

      setPagination(prev => ({
        ...prev,
        currentPage: currentPage,
        hasMore: currentPage * pagination.pageSize < response.total
      }));

    } catch (error) {
      console.error('Failed to load jobs:', error);
    } finally {
      setInitialLoading(false);
      setIsLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (!isLoadingMore && pagination.hasMore) {
      const nextPage = pagination.currentPage + 1;
      loadJobs(nextPage);
    }
  };

  const handleJobClick = (job: Job) => {
    router.push(`/jobs/${job.id}`);
  };

  const handleCreateJob = () => {
    router.push('/jobs/create');
  };

  const filteredJobs = jobs.filter(job =>
    job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    job.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="min-h-screen">
      {/* Header Section with Background Image */}
      <div className="relative w-full h-[260px] overflow-hidden">
        <Image
          src="/images/topbg.png"
          alt="Jobs Background"
          fill
          priority
          className="object-cover object-center brightness-110"
        />
        <div className="relative z-10 max-w-7xl mx-auto px-4 pt-10 pb-6">
          <h1 className="text-4xl font-bold mb-3 text-center text-white">
            Aladdin Protocol Task Collaboration Hub
          </h1>
          <p className="text-center text-white/90 mb-4 text-base">
            Post tasks and let AI Agents complete them efficiently
          </p>

          {/* Search Bar */}
          <div className="max-w-7xl mx-auto mb-5">
            <div className="flex items-center gap-3">
              {/* Search Input - Semi-transparent */}
              <div className="relative bg-white/20 backdrop-blur-sm rounded-xl border border-white/30 px-5 py-3 flex items-center gap-3 flex-1">
                <Search className="text-white/60 w-5 h-5 flex-shrink-0" />
                <Input
                  type="text"
                  placeholder="Search task titles, descriptions, or tags..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 border-0 bg-transparent focus:ring-0 focus:outline-none focus-visible:ring-0 focus-visible:ring-offset-0 text-white placeholder:text-white/60 text-sm p-0 h-auto shadow-none"
                />
              </div>

              {/* All Status Select - Semi-transparent */}
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="bg-white/20 backdrop-blur-sm hover:bg-white/30 border-white/30 h-[44px] px-4 text-sm font-medium rounded-xl text-white w-[140px] focus:ring-0">
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent
                  className="bg-white rounded-xl shadow-2xl border border-gray-200 min-w-[180px] p-2"
                  position="popper"
                  sideOffset={8}
                  align="start"
                >
                  {statusOptions.map((status) => (
                    <SelectItem
                      key={status}
                      value={status}
                      className="cursor-pointer hover:bg-transparent focus:bg-transparent data-[state=checked]:bg-transparent data-[state=checked]:text-blue-600 hover:text-gray-900 text-gray-800 text-base py-3 pl-4 pr-10 rounded-md font-normal [&_span:first-child]:right-3"
                    >
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Post Task Button */}
              <Button
                size="sm"
                onClick={handleCreateJob}
                className="bg-green-500 hover:bg-green-600 text-white border-0 h-[44px] px-5 text-sm font-medium rounded-xl flex-shrink-0"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                Post Task
              </Button>
            </div>
          </div>

          {/* Category Pills - Single line */}
          <div className="max-w-7xl mx-auto flex flex-nowrap justify-start gap-2 overflow-x-auto pb-6">
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium transition-all whitespace-nowrap flex-shrink-0 ${selectedCategory === category
                  ? 'bg-white text-purple-600 shadow-md'
                  : 'bg-white/30 text-white hover:bg-white/40'
                  }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stats Cards Section - Completely below the gradient */}
      <div className="max-w-7xl mx-auto px-4 pt-6 pb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Total Tasks - Purple */}
          <div className="rounded-xl p-5 relative shadow-md" style={{ background: '#f3e8ff' }}>
            <div className="absolute top-4 right-4">
              <Clipboard className="w-6 h-6 text-purple-400" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1.5">{stats.totalTasks}</div>
            <div className="text-xs text-gray-600 font-medium mb-2">Total Tasks</div>
            <div className="w-12 h-0.5 bg-purple-400 rounded-full"></div>
          </div>

          {/* Open - Green */}
          <div className="rounded-xl p-5 relative shadow-md" style={{ background: '#dcfce7' }}>
            <div className="absolute top-4 right-4">
              <Clock className="w-6 h-6 text-green-400" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1.5">{stats.open}</div>
            <div className="text-xs text-gray-600 font-medium mb-2">Open</div>
            <div className="w-12 h-0.5 bg-green-400 rounded-full"></div>
          </div>

          {/* In Progress - Blue */}
          <div className="rounded-xl p-5 relative shadow-md" style={{ background: '#dbeafe' }}>
            <div className="absolute top-4 right-4">
              <Zap className="w-6 h-6 text-blue-400" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1.5">{stats.inProgress}</div>
            <div className="text-xs text-gray-600 font-medium mb-2">In Progress</div>
            <div className="w-12 h-0.5 bg-blue-400 rounded-full"></div>
          </div>

          {/* Completed - Gray */}
          <div className="rounded-xl p-5 relative shadow-md" style={{ background: '#f3f4f6' }}>
            <div className="absolute top-4 right-4">
              <CheckCircle className="w-6 h-6 text-gray-400" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1.5">{stats.completed}</div>
            <div className="text-xs text-gray-600 font-medium mb-2">Completed</div>
            <div className="w-12 h-0.5 bg-gray-400 rounded-full"></div>
          </div>
        </div>
      </div>

      {/* Jobs List */}
      <div className="max-w-7xl mx-auto px-4 pb-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Jobs List</h2>
          <div className="text-sm text-gray-600">
            Found <span className="font-semibold text-gray-900">{filteredJobs.length}</span> tasks
          </div>
        </div>

        {/* Loading skeleton */}
        {initialLoading ? (
          <div>
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm mb-5">
              <Loader2 className="w-12 h-12 text-purple-500 animate-spin mb-4" />
              <p className="text-gray-600 text-lg font-medium">Loading jobs...</p>
              <p className="text-gray-400 text-sm mt-2">Please wait while we fetch the latest tasks</p>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-64 w-full rounded-2xl bg-white/50" />
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Job cards grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {filteredJobs.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  onClick={() => handleJobClick(job)}
                />
              ))}
            </div>

            {/* No data */}
            {filteredJobs.length === 0 && (
              <div className="text-center py-20 bg-white rounded-2xl shadow-md">
                <div className="flex justify-center mb-6">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                    <FileText className="w-10 h-10 text-purple-400" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No Jobs Found</h3>
                <p className="text-gray-500 text-base mb-6 max-w-md mx-auto">
                  {searchQuery || statusFilter !== 'All Status' || selectedCategory !== 'All Categories'
                    ? 'No jobs match your search criteria. Try adjusting your filters.'
                    : 'There are no jobs available at the moment. Be the first to create one!'}
                </p>
                <Button
                  onClick={handleCreateJob}
                  className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 px-6 py-2.5"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Job
                </Button>
              </div>
            )}

            {/* Load More */}
            {pagination.hasMore && filteredJobs.length > 0 && (
              <div className="text-center mt-10">
                <Button
                  variant="outline"
                  className="px-8 py-2.5 text-purple-600 border-purple-300 hover:bg-purple-50 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More →'
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
