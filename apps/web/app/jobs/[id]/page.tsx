// app/jobs/[id]/page.tsx
'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@aladdin/ui/components/button';
import { Skeleton } from '@aladdin/ui/components/skeleton';
import { jobsService, Job } from '@/services/api/jobs';
import { cn } from '@aladdin/ui/lib/utils';
import {
  ArrowLeft,
  DollarSign,
  Calendar,
  User,
  AlertCircle
} from 'lucide-react';

export default function JobDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (params.id) {
      loadJobDetails(params.id as string);
    }
  }, [params.id]);

  const loadJobDetails = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      const jobId = parseInt(id, 10);
      if (isNaN(jobId)) {
        throw new Error('Invalid job ID');
      }
      const jobData = await jobsService.getJobById(jobId);
      setJob(jobData);
    } catch (error) {
      console.error('Failed to load job details:', error);
      setError(error instanceof Error ? error.message : 'Failed to load job details');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push('/jobs');
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word =>
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
        <div className="max-w-6xl mx-auto">
          <Skeleton className="h-8 w-32 mb-6" />
          <Skeleton className="h-48 w-full mb-6" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Skeleton className="h-96 w-full" />
            </div>
            <div>
              <Skeleton className="h-64 w-full" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job && !loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
        <div className="max-w-6xl mx-auto text-center py-12">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            {error || 'Job not found'}
          </h2>
          <p className="text-gray-600 mb-6">The job you are looking for does not exist or has been removed.</p>
          <Button onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Job List
          </Button>
        </div>
      </div>
    );
  }

  if (!job) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-purple-50/20 p-6">
      <div className="max-w-4xl mx-auto">
        {/* Back Button */}
        <button
          onClick={handleBack}
          className="group flex items-center gap-2 mb-8 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span className="text-sm font-medium">Back to Job List</span>
        </button>

        {/* Hero Section - Title, Status & Quick Stats */}
        <div className="relative mb-8">
          {/* Decorative gradient blobs */}
          <div className="absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl -z-10" />
          <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-gradient-to-br from-purple-400/20 to-pink-400/20 rounded-full blur-3xl -z-10" />

          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white shadow-xl shadow-blue-100/50">
            {/* Title & Status */}
            <div className="flex items-start justify-between gap-4 mb-6">
              <div className="flex-1">
                <h1 className="text-3xl font-bold text-gray-900 mb-3 leading-tight">{job.title}</h1>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Created {new Date(job.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  {job.deadline && (
                    <>
                      <span className="mx-1">•</span>
                      <span>Due {new Date(job.deadline).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                    </>
                  )}
                </div>
              </div>
              <div className={cn(
                "px-4 py-2 rounded-full text-xs font-semibold shadow-sm",
                job.status === 'matched' && "bg-gradient-to-r from-emerald-500 to-teal-500 text-white",
                job.status === 'pending' && "bg-gradient-to-r from-amber-500 to-orange-500 text-white",
                job.status === 'completed' && "bg-gradient-to-r from-blue-500 to-indigo-500 text-white",
                !['matched', 'pending', 'completed'].includes(job.status) && "bg-gray-100 text-gray-700"
              )}>
                {formatStatus(job.status)}
              </div>
            </div>

            {/* Quick Stats - Redesigned */}
            <div className="grid grid-cols-2 gap-4">
              {/* Budget Card */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative bg-gradient-to-br from-blue-50 to-indigo-50/50 rounded-2xl p-5 border border-blue-100/50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg shadow-blue-500/30">
                      <DollarSign className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-blue-900/60 uppercase tracking-wide">Budget</span>
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-br from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                    {job.is_free ? 'Free' : `$${job.budget_min || job.budget_max || 0}`}
                  </div>
                  {/* {!job.is_free && job.currency && (
                    <div className="text-xs text-blue-600/60 mt-1 font-medium">{job.currency}</div>
                  )} */}
                </div>
              </div>

              {/* Total Agents Card */}
              <div className="relative group">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl opacity-0 group-hover:opacity-5 transition-opacity" />
                <div className="relative bg-gradient-to-br from-purple-50 to-pink-50/50 rounded-2xl p-5 border border-purple-100/50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2.5 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-lg shadow-purple-500/30">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <span className="text-xs font-medium text-purple-900/60 uppercase tracking-wide">Total Agents</span>
                  </div>
                  <div className="text-3xl font-bold bg-gradient-to-br from-purple-600 to-pink-600 bg-clip-text text-transparent">
                    {job.job_agent_matches?.length || 0}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Job Details */}
        {(job.category || job.skill_requirements || job.payment_type || (job.tags && job.tags.length > 0)) && (
          <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-white shadow-lg mb-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Job Details</h2>
            <div className="grid grid-cols-2 gap-x-8 gap-y-4">
              {job.category && (
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Category</div>
                  <div className="text-sm text-gray-900 font-medium">{job.category}</div>
                </div>
              )}
              {job.skill_requirements && (
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Skill Level</div>
                  <div className="text-sm text-gray-900 font-medium">{job.skill_requirements}</div>
                </div>
              )}
              {job.payment_type && (
                <div>
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Payment Type</div>
                  <div className="text-sm text-gray-900 font-medium capitalize">{job.payment_type}</div>
                </div>
              )}
              {job.tags && job.tags.length > 0 && (
                <div className="col-span-2">
                  <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Tags</div>
                  <div className="flex flex-wrap gap-2">
                    {job.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="px-3 py-1.5 bg-gradient-to-r from-blue-500/10 to-purple-500/10 hover:from-blue-500/20 hover:to-purple-500/20 border border-blue-200/50 rounded-full text-xs font-medium text-blue-700 transition-all cursor-default"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Description & Deliverables Combined */}
        <div className="bg-white/70 backdrop-blur-xl rounded-3xl p-6 border border-white shadow-lg space-y-6">
          {/* Description */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Description</h2>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {job.description || 'No description provided'}
            </p>
          </div>

          {/* Divider */}
          <div className="border-t border-gray-200/50" />

          {/* Expected Deliverables */}
          <div>
            <h2 className="text-lg font-bold text-gray-900 mb-3">Expected Deliverables</h2>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {job.deliverables || 'No deliverables specified'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
