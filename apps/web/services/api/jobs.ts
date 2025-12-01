// services/api/jobs.ts
import { request } from '@/lib/api/http';

// Backend API response types
export interface Job {
  id: number;
  title: string;
  description?: string;
  category?: string;
  tags: string[];
  priority: string; // 'low' | 'medium' | 'high'
  budget_min?: number;
  budget_max?: number;
  currency: string;
  skill_requirements?: string;
  deliverables?: string;
  deadline?: string;
  payment_type?: string; // 'fixed' | 'hourly' | 'milestone'
  auto_assign: boolean;
  auto_match: boolean;
  allow_bidding: boolean;
  enable_escrow: boolean;
  is_free: boolean;
  hash_id: string;
  status: string; // 'draft' | 'open' | 'matched' | 'in_progress' | 'delivered' | 'closed' | 'disputed'
  requester_id?: number;
  created_at: string;
  updated_at: string;
  users?: {
    id: number;
    wallet_address: string;
    username?: string;
  };
  assignments?: any[];
  artifacts?: any[];
  trials?: any[];
  job_agent_matches?: any[];
  completion_tx?: string;
}

export interface JobStatistics {
  completed: number;
  failed: number;
  working: number;
}

export interface CreateJobPayload {
  title: string;
  description?: string;
  category?: string;
  tags?: string[];
  priority?: string; // 'low' | 'medium' | 'high'
  budget_min?: number;
  budget_max?: number;
  currency?: string;
  skill_requirements?: string;
  deliverables?: string;
  deadline?: string;
  payment_type?: string; // 'fixed' | 'hourly' | 'milestone'
  auto_assign?: boolean;
  auto_match?: boolean;
  allow_bidding?: boolean;
  enable_escrow?: boolean;
  is_free?: boolean;
  hash_id: string;
  status?: string;
  requester_id?: number;
}

export interface PaginatedJobsResponse {
  data: Job[];
  total: number;
  page: number;
  limit: number;
}

class JobsService {
  /**
   * Get paginated jobs list
   * GET /jobs
   */
  async getJobs(params?: {
    page?: number;
    limit?: number;
    category?: string;
    status?: string;
  }): Promise<PaginatedJobsResponse> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.category) queryParams.append('category', params.category);
    if (params?.status) queryParams.append('status', params.status);

    const path = queryParams.toString()
      ? `/jobs?${queryParams.toString()}`
      : '/jobs';

    const response = await request<PaginatedJobsResponse>(path);
    return response.data;
  }

  /**
   * Get job by ID
   * GET /jobs/:id
   */
  async getJobById(id: number): Promise<Job> {
    const response = await request<Job>(`/jobs/${id}`);
    return response.data;
  }

  /**
   * Create a new job
   * POST /jobs
   */
  async createJob(payload: CreateJobPayload): Promise<Job> {
    const response = await request<Job>('/jobs', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return response.data;
  }

  /**
   * Update a job
   * PATCH /jobs/:id
   */
  async updateJob(id: number, payload: Partial<CreateJobPayload>): Promise<Job> {
    const response = await request<Job>(`/jobs/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
    return response.data;
  }

  /**
   * Delete a job
   * DELETE /jobs/:id
   */
  async deleteJob(id: number): Promise<void> {
    await request(`/jobs/${id}`, {
      method: 'DELETE',
    });
  }

  /**
   * Get jobs by requester ID
   * GET /jobs/requester/:requesterId
   */
  async getJobsByRequester(
    requesterId: number,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedJobsResponse> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const path = queryParams.toString()
      ? `/jobs/requester/${requesterId}?${queryParams.toString()}`
      : `/jobs/requester/${requesterId}`;

    const response = await request<PaginatedJobsResponse>(path);
    return response.data;
  }

  /**
   * Get jobs by status
   * GET /jobs/status/:status
   */
  async getJobsByStatus(
    status: string,
    params?: { page?: number; limit?: number }
  ): Promise<PaginatedJobsResponse> {
    const queryParams = new URLSearchParams();

    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());

    const path = queryParams.toString()
      ? `/jobs/status/${status}?${queryParams.toString()}`
      : `/jobs/status/${status}`;

    const response = await request<PaginatedJobsResponse>(path);
    return response.data;
  }

  /**
   * Trigger job matching
   * POST /jobs/:id/match
   */
  async triggerJobMatching(id: number): Promise<any> {
    const response = await request(`/jobs/${id}/match`, {
      method: 'POST',
    });
    return response.data;
  }

  /**
   * Get job matches
   * GET /jobs/:id/matches
   */
  async getJobMatches(id: number): Promise<any> {
    const response = await request(`/jobs/${id}/matches`);
    return response.data;
  }

  /**
   * Get job statistics (mock for now)
   */
  async getJobStatistics(_id: number): Promise<JobStatistics> {
    // This endpoint doesn't exist in the backend yet
    // Return mock data for now
    await new Promise(resolve => setTimeout(resolve, 300));

    return {
      completed: 0,
      failed: 0,
      working: 0
    };
  }
}

export const jobsService = new JobsService();
