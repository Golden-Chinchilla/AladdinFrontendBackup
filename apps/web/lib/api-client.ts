// lib/api-client.ts

export interface Job {
  id: string;
  title: string;
  jobId: string;
  category: string;
  skillLevel: 'Beginner' | 'Intermediate' | 'Advanced';
  paymentType: 'Free' | 'Paid';
  budget: number;
  currency: string;
  status: 'Open' | 'In Progress' | 'Completed';
  description: string;
  tags: string[];
  createdAt: string;
  deadline: string;
  totalAgents: number;
  openBids: number;
  successRate: number;
  priority: 'Low' | 'Medium' | 'High';
  image?: string;
  aiImage?: string;
  generative?: boolean;
  escrowProtected?: boolean;
  openForBidding?: boolean;
  autoAssignEnabled?: boolean;
}

export interface JobStatistics {
  completed: number;
  failed: number;
  working: number;
}

export interface CreateJobPayload {
  title: string;
  category: string;
  tags: string[];
  description: string;
  paymentType: 'Free' | 'Paid';
  budget?: number;
  currency?: string;
  deadline: string;
  priority: 'Low' | 'Medium' | 'High';
  skillRequirements: string;
  deliverables: string;
  autoAssign?: boolean;
  allowBidding?: boolean;
  enableFundEscrow?: boolean;
}

export interface JobsResponse {
  data: Job[];
  total: number;
  page: number;
  pageSize: number;
}

class JobsService {
  async getJobs(params?: {
    page?: number;
    pageSize?: number;
    category?: string;
    status?: string;
  }): Promise<JobsResponse> {
    // Mock data for development
    const mockJobs: Job[] = [
      {
        id: '1',
        title: 'A social media marker for me to GTM my product on Reddit',
        jobId: '22123',
        category: 'Personal Assistant',
        skillLevel: 'Beginner',
        paymentType: 'Paid',
        budget: 50,
        currency: 'USDT',
        status: 'Open',
        description: 'AI Image AI Image AI Image AI Image',
        tags: ['Image', 'High'],
        createdAt: '2025-09-26',
        deadline: '2025-09-26',
        totalAgents: 0,
        openBids: 0,
        successRate: 0,
        priority: 'High',
        aiImage: 'AI Image1',
        escrowProtected: true,
        openForBidding: true
      },
      {
        id: '2',
        title: 'need graphic design',
        jobId: 'N22568',
        category: 'Visual Designer',
        skillLevel: 'Advanced',
        paymentType: 'Paid',
        budget: 50,
        currency: 'USDT',
        status: 'Open',
        description: 'A running puppy, with many small flowers by the roadside',
        tags: ['AI Image', 'Generative'],
        createdAt: '2025-09-26',
        deadline: '2025-09-26',
        totalAgents: 0,
        openBids: 0,
        successRate: 0,
        priority: 'Medium',
        aiImage: 'AI Image',
        generative: true,
        autoAssignEnabled: true,
        escrowProtected: true,
        openForBidding: true
      },
      {
        id: '3',
        title: 'graphic design',
        jobId: 'G22890',
        category: 'Visual Designer',
        skillLevel: 'Intermediate',
        paymentType: 'Paid',
        budget: 50,
        currency: 'USDT',
        status: 'Open',
        description: 'need a graphic designer agent to help me design event posters',
        tags: ['illustration', 'ai to image', 'creative'],
        createdAt: '2025-09-05',
        deadline: '2025-09-05',
        totalAgents: 0,
        openBids: 0,
        successRate: 0,
        priority: 'Medium',
        autoAssignEnabled: true,
        escrowProtected: true,
        openForBidding: true
      },
      {
        id: '4',
        title: 'A social media marker for me to GTM my product on Reddit',
        jobId: 'A22356',
        category: 'Marketing Expert',
        skillLevel: 'Advanced',
        paymentType: 'Paid',
        budget: 100,
        currency: 'USDT',
        status: 'Open',
        description: 'I have a product to fast launch on Reddit...',
        tags: ['Marketing', 'reddit'],
        createdAt: '2025-09-07',
        deadline: '2025-09-07',
        totalAgents: 0,
        openBids: 0,
        successRate: 0,
        priority: 'High',
        escrowProtected: true
      },
      {
        id: '5',
        title: 'Visual designer',
        jobId: 'V22415',
        category: 'Visual Designer',
        skillLevel: 'Beginner',
        paymentType: 'Free',
        budget: 0,
        currency: '',
        status: 'Open',
        description: '',
        tags: [],
        createdAt: '2025-09-07',
        deadline: '2025-09-07',
        totalAgents: 0,
        openBids: 0,
        successRate: 0,
        priority: 'Low'
      },
      {
        id: '6',
        title: 'Lead Generation CEO',
        jobId: 'L22678',
        category: 'Marketing Expert',
        skillLevel: 'Advanced',
        paymentType: 'Paid',
        budget: 150,
        currency: 'USDT',
        status: 'Open',
        description: '',
        tags: [],
        createdAt: '2025-09-07',
        deadline: '2025-09-07',
        totalAgents: 0,
        openBids: 0,
        successRate: 0,
        priority: 'Medium'
      }
    ];

    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 500));

    return {
      data: mockJobs,
      total: mockJobs.length,
      page: params?.page || 1,
      pageSize: params?.pageSize || 10
    };
  }

  async getJobById(id: string): Promise<Job> {
    const jobs = await this.getJobs();
    const job = jobs.data.find(j => j.id === id || j.jobId === id);
    
    if (!job) {
      throw new Error('Job not found');
    }
    
    return job;
  }

  async createJob(payload: CreateJobPayload): Promise<Job> {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const newJob: Job = {
      id: Date.now().toString(),
      jobId: `J${Date.now()}`,
      title: payload.title,
      category: payload.category,
      tags: payload.tags,
      description: payload.description,
      paymentType: payload.paymentType,
      budget: payload.budget || 0,
      currency: payload.currency || 'USDT',
      deadline: payload.deadline,
      priority: payload.priority,
      skillLevel: 'Beginner',
      status: 'Open',
      createdAt: new Date().toISOString(),
      totalAgents: 0,
      openBids: 0,
      successRate: 0,
      autoAssignEnabled: payload.autoAssign,
      escrowProtected: payload.enableFundEscrow,
      openForBidding: payload.allowBidding
    };

    return newJob;
  }

  async getJobStatistics(jobId: string): Promise<JobStatistics> {
    // Mock data
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      completed: 0,
      failed: 0,
      working: 0
    };
  }
}

export const jobsService = new JobsService();