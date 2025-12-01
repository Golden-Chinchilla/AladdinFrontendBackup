"use client"

import React, { useState } from "react"
import { Briefcase, Users, FileText, TriangleAlert } from "lucide-react"
import PublishedJob, { Job } from "./publishedJob"
import PublishAgent, { Agent } from "./publishAgent"
import SignedAgent, { Agent as SignedAgentType } from "./signedAgent"
import DisputedAgent, { Dispute } from "./disputedAgents"
import { DashboardData } from '@/lib/api/auth'

type TabItem = {
  key: string
  id: string
  title: string
  count?: number
  Icon: React.ComponentType<React.SVGProps<SVGSVGElement>>
}

const DEFAULT_TABS: TabItem[] = [
  { key: "jobs", id:"myPublishedJobs", title: "My Published Jobs", count: 0, Icon: Briefcase },
  { key: "agents", id:"myPublishedAgents", title: "My Published Agents", count: 0, Icon: Users },
  { key: "signed", id:"signedAgents", title: "Signed Agents", count: 0, Icon: FileText },
  { key: "disputed", id:"disputedAgents", title: "Disputed Agents", count: 0, Icon: TriangleAlert },
]


export default function DetailTableTabs({ dashboard }: { dashboard: DashboardData }) {
  const tabs = DEFAULT_TABS.map((t) => ({ ...t, count: dashboard?.tabCounts?.[t.id as keyof typeof dashboard.tabCounts] ?? t.count }))
  const [active, setActive] = useState<string>('jobs')

  const handleClick = (key: string) => {
    setActive(key)
  }

  return (
    <div className="backdrop-blur-sm bg-[hsla(0,0%,100%,.35)] rounded-xl border  border-white/40 shadow-sm mt-8">
      <nav className="border-b border-gray-200" aria-label="dashboard tabs">
        <ul className="-mb-px flex space-x-8 px-6">
          {tabs.map((t) => {
            const isActive = t.key === active
            return (
              <li key={t.key} className="list-none">
                <button
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleClick(t.key)}
                  className={`flex items-center gap-3 pb-3 py-4 px-1 text-sm font-medium transition-colors focus:outline-none border-b-2 ${isActive
                    ? "text-blue-600 border-blue-500"
                    : "text-gray-600 border-transparent hover:text-gray-800"
                    }`}
                >
                  <t.Icon className={`w-5 h-5 ${isActive ? "text-blue-600" : "text-gray-400"}`} />
                  <span className="whitespace-nowrap">{t.title}</span>
                  {typeof t.count === "number" && (
                    <span
                      className={`ml-2 inline-flex items-center justify-center px-2 py-0.5 rounded-full text-xs font-semibold ${isActive ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
                        }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="p-6">
        {active === "jobs" ? (
          <PublishedJob active={active} />
        ) :
          active === "agents" ? (
            <PublishAgent active={active} />
          ) :
            active === "signed" ? (
              <SignedAgent active={active} />
            ) :
              active === "disputed" ? (
                <DisputedAgent active={active} />
              ) :
                null
        }

      </div>
    </div >
  )
}

