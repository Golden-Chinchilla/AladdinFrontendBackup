"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
} from "@aladdin/ui/components/card";
import { Badge } from "@aladdin/ui/components/badge";

import { Receipt, ArrowUpRight } from "lucide-react";
import Link from "next/link";

export type TxItem = {
  id: string;
  title: string;
  subtitle?: string;
  timestamp: number;
  amount: number;
  token: string;
  status: "Completed" | "Pending" | "Failed";
};

export function RecentTransactionsCard() {
  const items: TxItem[] = getMockTransactions().slice(0, 5);
  return (
    <Card className="overflow-hidden border-0 shadow-sm bg-gradient-to-b from-background to-muted/30">
      <CardHeader className="flex justify-between py-2">
        <CardTitle className="text-lg font-semibold">
          Recent Transactions
        </CardTitle>
        <CardAction>
          <Link
            href="#"
            className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium transition-colors"
          >
            <span>View All</span>
            <ArrowUpRight className="w-4 h-4 ml-1" />
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="flex flex-col">
          {items.map((tx) => (
            <Row key={tx.id} tx={tx} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function Row({ tx }: { tx: TxItem }) {
  const isPositive = tx.amount >= 0;
  const amountAbs = Math.abs(tx.amount).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });
  const dateStr = new Date(tx.timestamp * 1000).toLocaleString();

  return (
    <div className="flex items-center gap-4 py-4 px-5 mb-3 rounded-2xl bg-white hover:shadow-md border border-muted/20">
      <div className="mt-1 rounded-xl border p-2 bg-background text-muted-foreground">
        <Receipt className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="font-medium leading-6 truncate">{tx.title}</div>
            {tx.subtitle && (
              <div className="text-sm text-muted-foreground truncate">
                {tx.subtitle}
              </div>
            )}
            <div className="text-xs text-muted-foreground mt-1">{dateStr}</div>
          </div>
          <div className="text-right shrink-0">
            <div
              className={
                isPositive
                  ? "text-emerald-600 font-semibold"
                  : "text-red-600 font-semibold"
              }
            >
              {isPositive ? "+" : "-"}
              {amountAbs} {tx.token}
            </div>
            <div className="mt-1">
              <StatusBadge status={tx.status} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: TxItem["status"] }) {
  let variant: "default" | "secondary" | "destructive" | "outline" =
    "secondary";
  if (status === "Completed") variant = "default";
  if (status === "Pending") variant = "secondary";
  if (status === "Failed") variant = "destructive";
  return <Badge variant={variant}>{status}</Badge>;
}

function getMockTransactions(): TxItem[] {
  const now = Math.floor(Date.now() / 1000);
  return [
    {
      id: "1",
      title: "Agent Task Earnings",
      subtitle: "AI Data Analysis Report Generation",
      timestamp: now - 86400,
      amount: 500,
      token: "USDC",
      status: "Completed",
    },
    {
      id: "2",
      title: "Fund Staking",
      subtitle: "Stake for stable coin rewards",
      timestamp: now - 172800,
      amount: -2000,
      token: "USDC",
      status: "Completed",
    },
    {
      id: "3",
      title: "Staking Rewards",
      subtitle: "Daily staking reward distribution",
      timestamp: now - 259200,
      amount: 15.75,
      token: "stUSDC",
      status: "Completed",
    },
    {
      id: "4",
      title: "Job Fund Escrow",
      subtitle: "Smart Contract Code Audit",
      timestamp: now - 345600,
      amount: -1200,
      token: "USDC",
      status: "Pending",
    },
    {
      id: "5",
      title: "Agent Task Earnings",
      subtitle: "Marketing Strategy Development",
      timestamp: now - 432000,
      amount: 800,
      token: "USDC",
      status: "Completed",
    },
  ];
}
