"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@aladdin/ui/components/card";
import { Bolt, ShieldCheck, CircleDot } from "lucide-react";

export function AssetOverviewCard() {
  return (
    <Card className="bg-gradient-to-br from-blue-50 via-purple-50 to-green-50 shadow-sm border-none">
      <CardHeader>
        <CardTitle>Asset Overview</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* 单项 1 */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50/60">
          <div className="flex items-center gap-3">
            <Bolt className="text-blue-500" />
            <div>
              <p className="font-medium">Agent Earnings</p>
              <p className="text-sm text-muted-foreground">
                Active agent task income
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-blue-600">15,420.50 USDC</p>
            <p className="text-xs text-green-500">+12.5%</p>
          </div>
        </div>

        {/* 单项 2 */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-purple-50/60">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-purple-500" />
            <div>
              <p className="font-medium">Escrow Funds</p>
              <p className="text-sm text-muted-foreground">
                In job contract escrow
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-purple-600">8,950.00 USDC</p>
            <p className="text-xs text-amber-500">Pending allocation</p>
          </div>
        </div>

        {/* 单项 3 */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-green-50/60">
          <div className="flex items-center gap-3">
            <CircleDot className="text-green-500" />
            <div>
              <p className="font-medium">Staking Rewards</p>
              <p className="text-sm text-muted-foreground">8.5% APY</p>
            </div>
          </div>
          <div className="text-right">
            <p className="font-semibold text-green-600">12,750.75 stUSDC</p>
            <p className="text-xs text-green-500">+8.5% APY</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
