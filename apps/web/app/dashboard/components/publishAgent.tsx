"use client"

import React, { useEffect, useState, useCallback } from "react"
import { Eye, Edit, MoreHorizontal, Clock, Info } from "lucide-react"
import { getAgentsListById } from '@/lib/api/agent'
import { useAtom } from "jotai";
import { userAtom } from "@/lib/atoms/user";
import { useRouter } from 'next/navigation';

export type Agent = {
  created_at: string;
  id: number;
  name: string;
  subtitle?: string;
  category?: string;
  status?: "pending" | "active" | "paused";
  jobCount?: number | { completed: number; total: number };
  capacity?: number;
  earnings?: number;
  lastActivity?: string;
  imageUrl?: string;
}

export type PublishAgentProps = {
  agents: Agent[]
  onView?: (id: string) => void
  onEdit?: (id: string) => void
  onRefresh?: () => void
}

function Header({ agents, onRefresh }: { agents: Agent[]; onRefresh?: () => void }) {
  const [userInfo] = useAtom(userAtom);
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="text-lg font-semibold">My Published Agents</h3>
        <p className="text-sm text-gray-500">Wallet: {userInfo?.address}</p>
      </div>
      <div className="flex items-center gap-4">
        <button onClick={onRefresh} className="px-3 py-1 border rounded-md text-sm">Refresh</button>
        <div className="text-sm text-gray-600">Total {agents.length} agents</div>
      </div>
    </div>
  )
}

function TableHeader() {
  return (
    <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Agent Information</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Job Count</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Earnings</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Last Activity</th>
        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
      </tr>
    </thead>
  )
}

function formatCurrency(n?: number) {
  if (!n) return "$0"
  return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })
}

export default function PublishAgent({ active }: { active: string }) {
  const [userInfo] = useAtom(userAtom);
  const router = useRouter();

  const [agents, setAgents] = useState<Agent[]>([]);
  const onRefresh = useCallback(() => {
    if (!userInfo?.userId) return
    getAgentsListById(Number(userInfo?.userId)).then((res) => {
    // getAgentsListById(1).then((res) => {
      setAgents(res.data.data)
    })
  }, [userInfo?.userId])

  const onEdit = (id: number) => {
    router.push(`/deploy?id=${id}`)
  }

  // const onView = (id: string) => {

  // }
  useEffect(() => {
    if (active === "agents") {
      onRefresh()
    }
  }, [active, onRefresh])
  return (
    <div>
      <Header agents={agents} onRefresh={onRefresh} />
      <div className="overflow-hidden rounded-md border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <TableHeader />
          <tbody className="bg-white divide-y divide-gray-200">
          {agents.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No agents</td>
              </tr>
            ) : (agents.map((a) => (
              <AgentRow key={a.id} agent={a} onEdit={onEdit} />
            )))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function AgentRow({ agent, onEdit }: { agent: Agent; onEdit?: (id: number) => void }) {
  // 确保 capacity 和 jobCount 是数字类型
  let capacity = 20;
  let jobCount = 0;

  if (typeof agent.jobCount === 'object' && agent.jobCount !== null) {
    capacity = typeof agent.jobCount.total === 'number' ? agent.jobCount.total : 20;
    jobCount = typeof agent.jobCount.completed === 'number' ? agent.jobCount.completed : 0;
  } else if (typeof agent.jobCount === 'number') {
    // If jobCount is a number, use it as completed, capacity defaults to 20
    jobCount = agent.jobCount;
  }

  const progress = Math.min(100, Math.round((jobCount / Math.max(1, capacity)) * 100));

  const statusClasses =
    agent.status === "active"
      ? "inline-flex items-center px-3 py-1 rounded-full bg-green-50 text-green-700 text-sm font-semibold"
      : agent.status === "paused"
        ? "inline-flex items-center px-3 py-1 rounded-full bg-gray-100 text-gray-700 text-sm font-semibold"
        : "inline-flex items-center px-3 py-1 rounded-full bg-yellow-50 text-yellow-700 text-sm font-semibold"

  const displayDate = (d?: string) => {
    try {
      return d ? new Date(d).toLocaleDateString() : "-"
    } catch {
      return d ?? "-"
    }
  }

  const initials = (name = ""): string => {
    const trimmed = name.trim()
    if (!trimmed) return "A"
    const parts = trimmed.split(" ")
    return (parts[0]?.[0] ?? "A") + (parts[1]?.[0] ?? "")
  }

  return (
    <tr className="bg-white/60">
      <td className="px-6 py-4 align-top">
        <div className="flex items-start gap-4">
          {/* {agent.imageUrl ? (
            <img src={agent.imageUrl} alt={agent.name} className="w-12 h-12 rounded-md object-cover" />
          ) : (
            <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
              {initials(agent.name)}
            </div>
          )} */}

          <div>
            <div className="text-sm font-medium text-lg font-semibold text-gray-900">{agent.name}</div>
            {agent.subtitle && <div className="text-sm text-gray-500 mt-1">{agent.subtitle}</div>}
            <div className="text-xs text-gray-400 mt-2">{agent.category ?? "personal_assistant"} &middot; Created on {displayDate(agent.created_at?.toString())}</div>
          </div>
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle">
        <div className={statusClasses}>
          {/* <Info className="w-4 h-4 mr-2" /> */}
          { agent.status }
        </div>
      </td>

      <td className="px-6 py-4 align-middle">
        <div className="text-center text-gray-800 font-semibold">{jobCount} / {capacity}</div>
        <div className="w-36 h-2 bg-gray-100 rounded-full mt-2 mx-auto">
          <div className="h-2 rounded-full bg-gradient-to-r from-blue-400 to-blue-600" style={{ width: `${progress}%` }} />
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle text-gray-800 font-semibold">{formatCurrency(agent.earnings)}</td>

      <td className="px-6 py-4 text-center align-middle text-gray-700">
        <div className="flex items-center justify-center gap-2">
          <Clock className="w-4 h-4 text-gray-400" />
          <span>{displayDate(agent.lastActivity)}</span>
        </div>
      </td>

      <td className="px-6 py-4 text-right align-middle">
        <div className="flex items-center justify-end gap-3">
          {/* <button onClick={() => onView?.(agent.id)} className="text-blue-600 hover:text-blue-800">
            <Eye className="w-5 h-5" />
          </button> */}
          <button onClick={() => onEdit?.(agent.id)} className="text-gray-600 hover:text-gray-900">
            <Edit className="w-5 h-5" />
          </button>
          <button className="text-gray-400 hover:text-gray-600">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </td>
    </tr>
  )
}
