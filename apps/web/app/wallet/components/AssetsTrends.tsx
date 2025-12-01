"use client";

import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@aladdin/ui/components/card";
import { Tabs, TabsList, TabsTrigger } from "@aladdin/ui/components/tabs";
import { TrendingUp } from "lucide-react";
import { LineChart, Line, ResponsiveContainer } from "recharts";

const data = [
  { name: "Mon", value: 2000 },
  { name: "Tue", value: 2600 },
  { name: "Wed", value: 2400 },
  { name: "Thu", value: 3100 },
  { name: "Fri", value: 2800 },
];

export function AssetTrendsCard() {
  return (
    <Card className="bg-gradient-to-br from-white to-green-50 border-none shadow-sm">
      <CardHeader className="flex justify-between items-center">
        <CardTitle>Asset Trends</CardTitle>
        <Tabs defaultValue="7d">
          <TabsList>
            <TabsTrigger value="24h">24h</TabsTrigger>
            <TabsTrigger value="7d">7d</TabsTrigger>
            <TabsTrigger value="30d">30d</TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent>
        <div className="mb-4">
          <h2 className="text-2xl font-bold">$37,121.25</h2>
          <div className="flex items-center gap-2 text-green-500 text-sm">
            <TrendingUp className="w-4 h-4" />
            +5.2% (+$1,850.75) This week
          </div>
        </div>

        <div className="h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data}>
              <Line
                type="monotone"
                dataKey="value"
                stroke="#3b82f6"
                strokeWidth={2}
                fill="#bfdbfe"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
