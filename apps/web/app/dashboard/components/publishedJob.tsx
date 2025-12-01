
"use client"

import React, { use, useEffect, useState, useCallback } from "react"
import { Eye, Edit, MoreHorizontal, Calendar, Info } from "lucide-react"
import { jobsRequesterById } from '@/lib/api/job'
import { useAtom } from "jotai";
import { userAtom } from "@/lib/atoms/user";
import { useRouter } from 'next/navigation';

// 日期格式化函数
function formatDate(dateString: string): string {
  if (!dateString) return "Published on --/--/----";

  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Published on --/--/----";

    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return "Published on --/--/----";
  }
}


export type Job = {
  currency: string;
  job_agent_matches: Array<any>;
  budget_max: string;
  created_at: string;
  id: string
  title: string
  subtitle?: string
  category?: string
  publishedAt?: string
  status?: string
  budget?: string
  applicants?: number
  deadline?: string
}

export type PublishedJobProps = {
  jobs: Job[]
  onView?: (id: string) => void
  onEdit?: (id: string) => void
}

export type PublishedJobTrProps = {
  job: Job
  onView?: (id: string) => void
  onEdit?: (id: string) => void
}

function PublishedHeader({ jobs }: { jobs: Job[] }) {
  const [userInfo] = useAtom(userAtom);
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="text-lg font-semibold">My Published Jobs</h3>
        <p className="text-sm text-gray-500">Wallet: {userInfo?.address}</p>
      </div>
      <div className="flex items-center gap-4">
        <button className="px-3 py-1 border rounded-md text-sm">Refresh</button>
        <div className="text-sm text-gray-600">Total {jobs.length} jobs</div>
      </div>
    </div>
  )
}

function TableHeader() {
  return (
    <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Job Information</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Budget</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Applications/Assignment</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Deadline</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
      </tr>
    </thead>
  )
}

export default function PublishedJob({ active }: { active: string }) {
  const [userInfo] = useAtom(userAtom);
  const router = useRouter();
  const [jobs, setJobs] = useState<Job[]>([]);
  const onRefresh = useCallback(() => {
    if (!userInfo?.userId) return
    jobsRequesterById(Number(userInfo?.userId)).then((res) => {
      setJobs(res.data.data)
    })
  }, [userInfo?.userId])

  const onView = (id: string) => {
    router.push(`/dashboard/generateMatchResults?id=${id}`)
  }

  const onEdit = (id: string) => {
    // router.push(`/dashboard/jobs/${id}/edit`)
  }

  useEffect(() => {
    if (active === "jobs") {
      onRefresh()
    }
  }, [active])
  return (
    <div>
      <PublishedHeader jobs={jobs} />
      <div className="overflow-hidden rounded-md border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <TableHeader />
          <tbody className="bg-white divide-y divide-gray-200">
            {jobs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No jobs</td>
              </tr>
            ) : (jobs.map((j) => (
              <PublishedJobTr key={j.id} job={j} onView={onView} onEdit={onEdit} />
            )))}
          </tbody>
        </table>
      </div>
    </div>

  )
}

function PublishedJobTr({ job, onView, onEdit }: PublishedJobTrProps) {
  return (
    <tr className="bg-white/60">
      <td className="px-6 py-4 align-top">
        <div className="text-sm font-medium text-lg font-semibold text-gray-900">{job.title}</div>
        {job.subtitle && <div className="text-sm text-gray-500 mt-1">{job.subtitle}</div>}
        <div className="text-xs text-gray-400 mt-2">
          {job.category ?? "personal_assistant"} &middot; {formatDate(job.created_at)}
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-sm font-semibold">
          {/* <Info className="w-4 h-4 mr-2" /> */}
          {job.status}
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle text-gray-800 font-semibold">{job.budget_max ?? "0"}{job.currency ?? "USDT"}</td>

      <td className="px-6 py-4 text-center align-middle text-gray-800">{(job.job_agent_matches?.length ?? 0) + " applicants"}</td>

      <td className="px-6 py-4">
        <div className="flex items-center justify-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="flex-1">{job.deadline ?? "-"}</span>
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle text-gray-700">-</td>

      <td className="px-6 py-4 text-right align-middle">
        <div className="flex items-center justify-end gap-3">
          <button onClick={() => onView?.(job.id)} className="text-blue-600 hover:text-blue-800">
            <Eye className="w-5 h-5" />
          </button>
          {/* <button onClick={() => onEdit?.(job.id)} className="text-gray-600 hover:text-gray-900">
            <Edit className="w-5 h-5" />
          </button> */}
          <button className="text-gray-400 hover:text-gray-600">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </td>
    </tr>
  )
}

