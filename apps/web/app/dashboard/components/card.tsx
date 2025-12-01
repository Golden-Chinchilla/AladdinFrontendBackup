"use client"
import { TrendingUp, Users, FileText, Clock, CircleCheckBig, TriangleAlert } from 'lucide-react'
import { DashboardData } from '@/lib/api/auth'
export default function Card({ dashboard }: { dashboard: DashboardData }) {

  const stats = dashboard?.stats || {}

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" >
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200/50 shadow-sm" >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Published Agents</p>
            <p className="text-2xl font-bold text-gray-900">{ stats.publishedAgents || 0 }</p>
            <p className="text-sm flex items-center mt-1 text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" color="#16a34a" />+{stats.publishedAgentsThisMonth || 0} since last week
            </p>
          </div>
          <div className="p-3 bg-white/80 rounded-lg">
            <Users className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-6 border border-green-200/50 shadow-sm" >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Active Contracts</p>
            <p className="text-2xl font-bold text-gray-900">{ stats.activeContracts || 0 }</p>
            <p className="text-sm flex items-center mt-1 text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" color="#16a34a" />+{stats.activeContractsThisWeek || 0} since last week
            </p>
          </div>
          <div className="p-3 bg-white/80 rounded-lg">
            <FileText className="w-6 h-6 text-green-600" />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6 border border-purple-200/50 shadow-sm" >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Completed Jobs</p>
            <p className="text-2xl font-bold text-gray-900">{ stats.completedJobs || 0 }</p>
            {/* <p className="text-sm flex items-center mt-1 text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" color="#16a34a" />+{stats} since last week
            </p> */}
          </div>
          <div className="p-3 bg-white/80 rounded-lg">
            <CircleCheckBig className="w-6 h-6 text-purple-600" />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-6 border border-orange-200/50 shadow-sm" >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Total Earnings</p>
            <p className="text-2xl font-bold text-gray-900">${ stats.totalEarnings || 0 }</p>
            {/* <p className="text-sm flex items-center mt-1 text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" color="#16a34a" />+{stats.} since last week
            </p> */}
          </div>
          <div className="p-3 bg-white/80 rounded-lg">
            <TrendingUp className="w-6 h-6 text-orange-600" />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border border-blue-200/50 shadow-sm" >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">In Progress Jobs</p>
            <p className="text-2xl font-bold text-gray-900">{ stats.inProgressJobs || 0 }</p>
            {/* <p className="text-sm flex items-center mt-1 text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" color="#16a34a" />+{stats.inProgressJobs} since last week
            </p> */}
          </div>
          <div className="p-3 bg-white/80 rounded-lg">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
        </div>
      </div>
      <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-xl p-6 border border-red-200/50 shadow-sm" >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Disputes</p>
            <p className="text-2xl font-bold text-gray-900">{ stats.disputes || 0 }</p>
            <p className="text-sm flex items-center mt-1 text-green-600">
              <TrendingUp className="w-4 h-4 mr-1" color="#16a34a" />+{stats.disputesThisWeek || 0} since last week
            </p>
          </div>
          <div className="p-3 bg-white/80 rounded-lg">
            <TriangleAlert className="w-6 h-6 text-red-600" />
          </div>
        </div>
      </div>
    </div >
  )
}