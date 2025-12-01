'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@aladdin/ui/components/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@aladdin/ui/components/tabs';
import { JobForm } from '@/components/jobs/job-form';
import { QuickJobCreation } from '@/components/jobs/quick-job-creation';
import { jobsService, CreateJobPayload } from '@/services/api/jobs';
import { Toaster } from "@aladdin/ui/components/sonner"

export default function CreateJobPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('form');
  const [loading, setLoading] = useState(false);

  const handleCreateJob = async (data: CreateJobPayload) => {
    try {
      setLoading(true);
      const newJob = await jobsService.createJob(data);
      // Toaster.success("Job created successfully!")
      // toast({
      //   title: 'Success',
      //   description: 'Job created successfully!',
      // });
      router.push(`/jobs/${newJob.id}`);
    } catch (error) {
      console.error('Failed to create job:', error);
      // Toaster.error("Failed to create job. Please try again.")
      // toast({
      //   title: 'Error',
      //   description: 'Failed to create job. Please try again.',
      //   variant: 'destructive',
      // });
    } finally {
      setLoading(false);
    }
  };

  const handleQuickCreate = async (description: string) => {
    // For quick creation, we'll use some default values
    const quickJobData: CreateJobPayload = {
      title: description.slice(0, 100), // Use first 100 chars as title
      category: 'Personal Assistant',
      tags: ['quick', 'ai-generated'],
      description: description,
      payment_type: 'Free',
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
      priority: 'Medium',
      skill_requirements: 'Auto-generated based on description',
      deliverables: 'As described in the job description',
      auto_assign: true,
      allow_bidding: true,
      enable_escrow: false,
      hash_id: '',
    };

    await handleCreateJob(quickJobData);
  };
  console.log('first', 1111, activeTab)
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="!w-full grid grid-cols-2 gap-3 mb-8 bg-white/40 backdrop-blur-sm p-2 rounded-2xl border border-white/60 shadow-sm h-auto">
            <TabsTrigger
              value="form"
              className="!h-11 text-base font-medium rounded-xl data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-500 hover:bg-white/80 hover:shadow-sm transition-all duration-200"
            >
              Job Form
            </TabsTrigger>
            <TabsTrigger
              value="quick"
              className="!h-11 text-base font-medium rounded-xl data-[state=active]:bg-blue-500 data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=inactive]:text-gray-500 hover:bg-white/80 hover:shadow-sm transition-all duration-200"
            >
              Quick Job Creation
            </TabsTrigger>
          </TabsList>

          <TabsContent value="form">
            <JobForm
              onSubmit={handleCreateJob}
              loading={loading}
            />
          </TabsContent>

          <TabsContent value="quick">
            <QuickJobCreation
              onSubmit={handleQuickCreate}
              loading={loading}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}