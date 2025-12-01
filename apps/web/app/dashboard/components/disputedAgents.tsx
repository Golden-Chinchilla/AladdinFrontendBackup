"use client"

import React, { useEffect, useCallback } from "react"
import { Eye, MessageCircle, MoreHorizontal, Clock, User, AlertTriangle } from "lucide-react"
import { Progress } from "@aladdin/ui/components/progress"
import { getDisputedAgentsById } from "@/lib/api/agent"

export type Dispute = {
  id: string
  title: string
  jobTitle?: string
  description?: string
  tags?: string[]
  priority?: "low" | "medium" | "high"
  status?: "investigating" | "open" | "resolved"
  amount?: number
  reporterName?: string
  reportedAt?: string
  mediator?: string
  updatedAt?: string
  progress?: number // 0-100
}

export type DisputedAgentsProps = {
  disputes: Dispute[]
  onView?: (id: string) => void
  onChat?: (id: string) => void
  onMore?: (id: string) => void
  onRefresh?: () => void
}

function Header({ disputes, onRefresh }: { disputes: Dispute[]; onRefresh?: () => void }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h3 className="text-lg font-semibold">Dispute Resolution Center</h3>
        <p className="text-sm text-gray-500">Manage and track dispute cases for your published agents</p>
      </div>
      <div className="flex items-center gap-4">
        <button onClick={onRefresh} className="px-3 py-1 border rounded-md text-sm">Refresh</button>
        <div className="text-sm text-gray-600">Total {disputes.length} dispute case{disputes.length !== 1 ? 's' : ''}</div>
      </div>
    </div>
  )
}

function TableHeader() {
  return (
    <thead className="bg-gray-50">
      <tr>
        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dispute Information</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Type/Status</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Reporter</th>
        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Progress</th>
        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
      </tr>
    </thead>
  )
}

function formatCurrency(n?: number) {
  if (n == null) return "$0"
  return n.toLocaleString(undefined, { style: "currency", currency: "USD", maximumFractionDigits: 0 })
}

const statusClass = (s?: Dispute["status"]) => {
  if (s === "resolved") return "inline-flex items-center px-3 py-1 rounded-full border bg-green-100 bg-green-50 text-green-700 text-sm font-semibold"
  if (s === "open") return "inline-flex items-center px-3 py-1 rounded-full border bg-yellow-100 bg-yellow-50 text-yellow-700 text-sm font-semibold"
  return "inline-flex items-center px-3 py-1 rounded-full bg-amber-50 border bg-yellow-100 text-amber-700 text-sm font-semibold"
}

const priorityBadge = (p?: Dispute["priority"]) => {
  if (p === "high") return "bg-red-100 text-red-700"
  if (p === "medium") return "bg-orange-100 text-orange-700"
  return "bg-gray-100 text-gray-700"
}

export default function DisputedAgents({ active }: { active: string }) {

  const [disputes, setDisputes] = React.useState<Dispute[]>([])

  const onRefresh = useCallback(() => {
    getDisputedAgentsById(1).then(res => {
      setDisputes(res.data.data || [])
    })
  }, [])

  const onView = (id: string) => {

  }

  const onChat = (id: string) => {

  }

  const onMore = (id: string) => {

  }


  useEffect(() => {
    onRefresh()
  }, [active, onRefresh])

  return (
    <div>
      <Header disputes={disputes} onRefresh={onRefresh} />

      <div className="overflow-hidden rounded-md border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
          <TableHeader />
          <tbody className="bg-white divide-y divide-gray-200">
            {disputes.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No dispute cases</td>
              </tr>
            ) : (
              disputes.map((d) => (
                <DisputeRow key={d.id} dispute={d} onView={onView} onChat={onChat} onMore={onMore} />
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function DisputeRow({ dispute, onView, onChat, onMore }: { dispute: Dispute; onView?: (id: string) => void; onChat?: (id: string) => void; onMore?: (id: string) => void }) {
  const displayDate = (d?: string) => {
    try {
      return d ? new Date(d).toLocaleDateString() : "-"
    } catch {
      return d ?? "-"
    }
  }

  const progress = Math.max(0, Math.min(100, dispute.progress ?? 0))

  return (
    <tr className="bg-white/60">
      <td className="px-6 py-4 align-top">
        <div className="flex items-start gap-4">
          {/* <div className="w-12 h-12 rounded-md bg-red-50 flex items-center justify-center text-red-600">
            
          </div> */}

          <div>
            <div className="text-sm font-medium text-gray-900 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2 text-red-500" />
              {dispute.title}
            </div>
            {dispute.jobTitle && <div className="text-sm text-gray-600 mt-1">Job: {dispute.jobTitle}</div>}
            {dispute.description && <div className="text-xs text-gray-500 mt-1 max-w-xs truncate">{dispute.description}</div>}

            <div className="flex items-center mt-2 space-x-2">
              {dispute.tags?.map((t) => (
                <div key={t} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">{t}</div>
              ))}
              {dispute.priority && (
                <div className={`text-xs px-2 py-1 rounded-md ${priorityBadge(dispute.priority)}`}>{dispute.priority === 'high' ? 'High' : dispute.priority}</div>
              )}
            </div>
          </div>
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle">
        <div className={statusClass(dispute.status)}>
          <Clock className="w-4 h-4 mr-2" />
          {dispute.status === 'resolved' ? 'Resolved' : dispute.status === 'open' ? 'Open' : 'Investigating'}
        </div>
      </td>

      <td className="px-6 py-4 text-center align-middle text-gray-800 font-semibold">{formatCurrency(dispute.amount)}</td>

      <td className="px-6 py-4 text-center align-middle text-gray-700">
        <div className="flex items-center justify-center gap-2">
          <User className="w-4 h-4 text-gray-400" />
          <div className="text-sm">
            <div className="font-medium">{dispute.reporterName ?? '-'}</div>
            <div className="text-xs text-gray-400">{displayDate(dispute.reportedAt)}</div>
          </div>
        </div>
      </td>

      <td className="px-6 py-4 align-middle">
        <div className="flex flex-col items-start">
          <a className="text-blue-600 hover:underline">{dispute.mediator ?? 'Unassigned'}</a>
          <div className="text-xs text-gray-400 mt-1">Updated: {displayDate(dispute.updatedAt)}</div>

          <div className="w-56 h-1 bg-gray-100 rounded-full mt-3">
            <Progress value={progress} className="from-amber-400 to-amber-600" />
            {/* <div className="h-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-600" style={{ width: `${progress}%` }} /> */}
          </div>
        </div>
      </td>

      <td className="px-6 py-4 text-right align-middle">
        <div className="flex items-center justify-end gap-3">
          <button onClick={() => onView?.(dispute.id)} className="text-blue-600 hover:text-blue-800">
            <Eye className="w-5 h-5" />
          </button>
          <button onClick={() => onChat?.(dispute.id)} className="text-green-600 hover:text-green-800">
            <MessageCircle className="w-5 h-5" />
          </button>
          <button onClick={() => onMore?.(dispute.id)} className="text-gray-400 hover:text-gray-600">
            <MoreHorizontal className="w-5 h-5" />
          </button>
        </div>
      </td>
    </tr>
  )
}

