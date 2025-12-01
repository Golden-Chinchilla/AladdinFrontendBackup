"use client"

import React, { useState, useEffect, useCallback } from "react"
import { Eye, MessageCircle, MoreHorizontal, Clock, Calendar, DollarSign, CheckCircle, Clock as ClockIcon } from "lucide-react"
import { AgentChatAdvanced } from '@/components/agent-chat-advanced'
import { getSignedAgentsById } from "@/lib/api/agent"
import { userAtom } from "@/lib/atoms/user"
import { useAtom } from "jotai"

export type Agent = {
  created_at(created_at: any): React.ReactNode
  authorBio: string
  briefDescription: string
  id: string
  name: string
  subtitle?: string
  category?: string
  publisher?: string
  createdAt?: string
  status?: "live" | "paused" | "draft"
  completed?: number
  totalTasks?: number
  jobCount?: number
  capacity?: number
  earnings?: number
  signedAt?: string
  deadline?: string
}

export type SignedAgentProps = {
  agents: Agent[]
  onChat?: (id: string) => void
  onView?: (id: string) => void
}

function Header({ agents }: { agents: Agent[] }) {
  const active = agents.filter((a) => a.status === "live").length
  const pending = agents.filter((a) => a.status === "draft").length
  const canChat = agents.filter((a) => a.status === "live").length // 简化：active 可对话
  const totalEarnings = agents.reduce((s, a) => s + (a.earnings ?? 0), 0)

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-4">已签署的 Agents 合约</h3>

      <div className="grid grid-cols-4 gap-4">

        <div className="p-4 rounded-lg border border-green-100 bg-green-50">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-green-600 mr-3" />
            <div>
              <div className="text-sm text-green-700">生效合约</div>
              <div className="text-3xl font-semibold text-green-800">{active}</div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg border border-yellow-100 bg-yellow-50">
          <div className="flex items-center">
            <Clock className="w-8 h-8 text-yellow-600 mr-3" />
            <div>
              <div className="text-sm text-yellow-700">待生效</div>
              <div className="text-3xl font-semibold text-yellow-800">{pending}</div>
            </div>
          </div>

        </div>

        <div className="p-4 rounded-lg border border-blue-100 bg-blue-50">
          <div className="flex items-center">
            <DollarSign className="w-8 h-8 text-blue-600 mr-3" />
            <div>
              <div className="text-sm text-blue-700">总收益</div>
              <div className="text-3xl font-semibold text-blue-800">{formatCurrency(totalEarnings)}</div>
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg border border-purple-100 bg-purple-50">
          <div className="flex items-center">
            <MessageCircle className="w-8 h-8 text-purple-600 mr-3" />
            <div>
              <div className="text-sm text-purple-700">可对话</div>
              <div className="text-3xl font-semibold text-purple-800">{canChat}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function TableHeader() {
  return (
    <thead className="bg-white">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">AGENT 信息</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">合约状态</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">任务进度</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">收益</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">合约期限</th>
        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">操作</th>
      </tr>
    </thead>
  )
}

function formatCurrency(n?: number) {
  if (!n) return "¥0"
  try {
    return n.toLocaleString(undefined, { style: "currency", currency: "CNY", maximumFractionDigits: 0 })
  } catch {
    return `¥${n}`
  }
}

function displayDate(d?: string) {
  if (!d) return "-"
  try {
    return new Date(d).toLocaleDateString()
  } catch {
    return d
  }
}

function daysRemaining(deadline?: string) {
  if (!deadline) return null
  try {
    const now = new Date()
    const end = new Date(deadline)
    const ms = end.getTime() - new Date(now.toDateString()).getTime() // compare by day
    const days = Math.ceil(ms / (1000 * 60 * 60 * 24))
    return days
  } catch {
    return null
  }
}

export default function SignedAgent({ active }: { active: string }) {
  const [userInfo] = useAtom(userAtom);
  const [selectedAgent, setSelectedAgent] = useState<Agent | null>(null)
  const [agents, setAgents] = useState<Agent[]>([])
  const onRefresh = useCallback(() => {
    if (!userInfo?.userId) return
    getSignedAgentsById(Number(userInfo?.userId)).then(res => {
      setAgents(res.data.data || [])
    })
  }, [userInfo?.userId])

  const onView = (id: string) => {

  }

  const onMore = (id: string) => {

  }

  useEffect(() => {
    onRefresh()
  }, [active, onRefresh])

  const onChat = (id: string) => {
    setSelectedAgent(agents.find((a) => a.id === id) ?? null)
  }
  return (
    <div>
      <Header agents={agents} />

      <div className="overflow-hidden rounded-md border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <TableHeader />

          <tbody className="bg-white divide-y divide-gray-200">
          {agents.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No agents</td>
              </tr>
            ) : (agents.map((a) => (
              <AgentRow key={a.id} agent={a} onChat={onChat} onView={onView} />
            )))}
          </tbody>
        </table>
      </div>

      {/* <div className="mt-4 text-sm text-gray-500">显示 6 到 8 条，共 {agents.length} 条记录</div> */}
      {/* 聊天弹框 */}
      {selectedAgent && (
        <AgentChatAdvanced
          agent={selectedAgent as any}
          isOpen={!!selectedAgent}
          onClose={() => setSelectedAgent(null)}
        />
      )}

    </div>
  )
}

function AgentRow({ agent, onChat, onView }: { agent: Agent; onChat?: (id: string) => void; onView?: (id: string) => void }) {
  const completed = agent.completed ?? 0
  const total = agent.totalTasks ?? 1
  const progress = Math.min(100, Math.round((completed / Math.max(1, total)) * 100))

  const statusClasses =
    agent.status === "live"
      ? "inline-flex items-center whitespace-nowrap px-2 py-1 flex-shrink-0 rounded-full text-center text-xs font-medium border bg-green-50 text-green-700  "
      : agent.status === "paused" || agent.status === "draft" ? "inline-flex items-center whitespace-nowrap text-center px-2 py-1 rounded-full text-xs font-medium border bg-gray-100 text-gray-700" 
      : "inline-flex items-center whitespace-nowrap text-center px-2 py-1 rounded-full text-xs font-medium border bg-yellow-50 text-yellow-700"

  const remain = daysRemaining(agent.deadline)

  const remainingEl = remain == null ? (
    <span className="text-gray-400">-</span>
  ) : (
    <div className={`text-sm ${remain >= 0 ? "text-green-600" : "text-red-600"}`}>剩余 {remain} 天</div>
  )

  const initials = (name = "") => {
    const trimmed = name?.trim?.() || ""
    if (!trimmed) return "A"
    const parts = trimmed.split(/\s+/).filter(Boolean)
    if (!parts.length) return "A"
    const first = parts[0]?.[0] ?? "A"
    const second = parts[1]?.[0] ?? ""
    return first + second
  }

  return (
    <tr className="bg-white/60">
      <td className="px-6 py-4 align-top">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-md bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
            {initials(agent.name)}
          </div>

          <div>
            <div className="text-lg font-semibold text-gray-900">{agent.name}</div>
            {agent.briefDescription && <div className="text-sm text-gray-500 mt-1">{agent.briefDescription}</div>}
            {agent.authorBio && <div className="text-xs text-gray-400 mt-2">发布者: {agent.authorBio}</div>}
          </div>
        </div>
      </td>
      <td className="px-6 py-4 text-center align-middle">
        <div className={statusClasses}>
          {agent.status === "live" ? "生效中" : agent.status === "paused" || agent.status === "draft" ? "已暂停/草稿" : "待生效"}
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle">

        <div className="text-center text-gray-800 font-semibold">{completed} / {total} 完成</div>
        <div className="w-36 h-2 bg-gray-100 rounded-full mt-2 mx-auto">
          <div className="h-2 rounded-full bg-gradient-to-r from-green-400 to-green-600" style={{ width: `${progress}%` }} />
        </div>
        <div className="text-xs text-gray-400 mt-1 text-center">{progress}% 完成率</div>
      </td>

      <td className="px-6 py-4 text-center align-middle text-gray-800 font-semibold">{formatCurrency(agent.earnings)}</td>

      <td className="px-6 py-4 text-center align-middle text-gray-700">
        <div className="text-sm">{displayDate(agent.deadline ?? "")}</div>
        <div className="text-xs text-gray-400">签署于: {displayDate(agent.created_at?.toString() ?? "")}</div>
        {remainingEl}
      </td>

      <td className="px-6 py-4 text-right align-middle">
        <div className="flex items-center justify-end gap-3">
          <button onClick={() => onChat?.(agent.id)} className="text-blue-600 hover:text-blue-800">
            <MessageCircle className="w-5 h-5" />
          </button>
          <button onClick={() => onView?.(agent.id)} className="text-gray-600 hover:text-gray-900">
            <Eye className="w-5 h-5" />
          </button>
          <button className="text-gray-400 hover:text-gray-600">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </td>
    </tr>
  )
}
