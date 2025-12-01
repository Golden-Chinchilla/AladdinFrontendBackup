"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@aladdin/ui/components/card";
import { Eye, Bitcoin } from "lucide-react";

interface WalletCardProps {
  title: string;
  balance: string;
  currency: string;
  bgColor?: string;
  icon?: React.ReactNode; // 左上角图标
  toggle?: React.ReactNode; // 右上角动作图标（👁️）
  footerActions?: React.ReactNode; // 底部按钮区域
  updatedAt?: string;
}

export function BaseWalletCard({
  title,
  balance,
  currency,
  icon = <Bitcoin size={36} />,
  toggle = <Eye />,
  footerActions,
  bgColor = "bg-orange-400",
  updatedAt,
}: WalletCardProps) {
  return (
    <Card
      className={`${bgColor} text-white rounded-2xl shadow-lg p-5 relative overflow-hidden transform transition-transform duration-300 hover:scale-105`}
    >
      {/* 顶部 */}
      <CardHeader className="flex items-center justify-between">
        <div className="flex justify-start gap-x-2">
          {icon}
          <div className="flex flex-col">
            <CardTitle className="text-base">{title}</CardTitle>
            <CardDescription>**** 4444</CardDescription>
          </div>
        </div>
        <div>
          {toggle && (
            <button className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition">
              {toggle}
            </button>
          )}
        </div>
      </CardHeader>

      {/* 中部金额 */}
      <CardContent>
        <div className="font-bold">
          <p className="text-3xl">{balance}</p>
          <p className="text-sm">{currency}</p>
        </div>
      </CardContent>

      {/* 底部 */}
      <CardFooter className="flex justify-between items-center">
        <span className="text-sm opacity-80">Updated {updatedAt}</span>
        {footerActions && <div className="flex gap-2">{footerActions}</div>}
      </CardFooter>
    </Card>
  );
}
