"use client";

import Image from "next/image";
import { Wallet, TrendingUp, Eye } from "lucide-react";

export function WalletHeader() {
  return (
    <div className="relative w-full min-h-[260px] flex flex-col items-center justify-center text-white overflow-hidden">
      <Image
        src="/images/topbg.png"
        alt="Wallet Background"
        fill
        priority
        className="object-cover object-center brightness-110"
      />

      {/* 内容区域 */}
      <div className="relative z-10 text-center">
        {/* 标题 */}
        <div className="flex justify-center items-center gap-4">
          <Wallet size={52} />
          <div className="flex flex-col">
            <h1 className="text-3xl font-bold mb-2">My Wallet</h1>
            <p className="text-purple-100 mb-6">
              Agent Earnings · Job Escrow · Staking Finance
            </p>
          </div>
        </div>

        {/* 资产卡片 */}
        <div className="bg-white/10 backdrop-blur-md px-8 py-5 rounded-2xl shadow-lg inline-block">
          <p className="text-sm text-purple-200">Total Assets</p>
          <div className="flex items-center justify-center gap-8 mt-1">
            <span className="text-3xl font-bold">37,121.25 USDC</span>
            <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition">
              <Eye />
            </button>
          </div>
          {true && (
            <div className="flex gap-2 justify-center items-center">
              <TrendingUp size={16} color="oklch(87.1% 0.15 154.449)" />
              <p className="text-green-300 text-sm">+5.2% Today</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
