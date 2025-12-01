"use client";
import Card from "./components/card";
import { useState, useEffect, useRef } from "react";
import DetailTable from "./components/detailTable";
import { AgentChatAdvanced } from "@/components/agent-chat-advanced";
import { getDashboard } from "@/lib/api/auth";
import { useAtom } from "jotai";
import { userAtom } from "@/lib/atoms/user";
// import { usePrivy } from "@privy-io/react-auth";
export default function Dashboard() {
  // const { ready } = usePrivy();
  // // 如果钱包状态还未准备好，显示加载状态
  // if (!ready) {
  //   return (
  //     <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-yellow-50 flex items-center justify-center">
  //       <div className="text-center">
  //         <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
  //         <p className="text-gray-600">Loading wallet status...</p>
  //       </div>
  //     </div>
  //   );
  // }
  const [userInfo] = useAtom(userAtom);
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  type DashboardData = {
    stats: {
      publishedAgents: number;
      publishedAgentsThisMonth: number;
      activeContracts: number;
      activeContractsThisWeek: number;
      completedJobs: number;
      totalEarnings: number;
      inProgressJobs: number;
      disputes: number;
      disputesThisWeek: number;
    };
    tabCounts: {
      myPublishedJobs: number;
      myPublishedAgents: number;
      signedAgents: number;
      disputedAgents: number;
    };
  } | null;

  // 使用 useRef 来跟踪已经获取过数据的 userId，避免重复调用
  const fetchedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!userInfo?.userId) return;

      console.log(userInfo.userId, fetchedUserIdRef.current);
      // 如果已经为这个 userId 获取过数据，则跳过
      if (fetchedUserIdRef.current === userInfo.userId) {
        return;
      }
      fetchedUserIdRef.current = userInfo.userId;

      const response = await getDashboard(Number(userInfo.userId));
      setDashboard(response.data);
    };
    fetchDashboardData();
  }, [userInfo?.userId]);

  return (
    <div className="relative z-[2] min-h-screen">
      <div className="relative overflow-hidden shadow-lg h-64 md:h-80 lg:h-96">
        <video
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute top-0 left-0 w-full h-full object-cover"
        >
          <source src="/agents/workflow.mp4" type="video/mp4"></source>
          Your browser does not support video playback
        </video>
        <div className="absolute inset-0 bg-black opacity-40"></div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {dashboard && (
          <>
            <Card dashboard={dashboard} />
            <DetailTable dashboard={dashboard} />
          </>
        )}
      </div>
    </div>
  );
}
