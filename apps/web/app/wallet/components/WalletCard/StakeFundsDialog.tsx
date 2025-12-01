"use client";

import { useState } from "react";
import {
  Dialog,
  DialogTrigger,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@aladdin/ui/components/dialog";
import { Button } from "@aladdin/ui/components/button";
import { Input } from "@aladdin/ui/components/input";
import { Label } from "@aladdin/ui/components/label";
import { NumericFormat } from "react-number-format";

export function StakeFundsDialog({
  trigger,
  apy = 0.085,
  symbol = "USDC",
  defaultAmount = 0,
  onConfirm,
}: {
  trigger: React.ReactElement;
  apy?: number;
  symbol?: string;
  defaultAmount?: number;
  onConfirm?: (amount: number) => void;
}) {
  const [amount, setAmount] = useState<number>(defaultAmount);
  const yearly = amount * apy;
  const monthly = yearly / 12;

  return (
    <Dialog>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm data-[state=closed]:animate-out data-[state=open]:animate-in" />
        <DialogContent
          showCloseButton={false}
          className="fixed left-1/2 top-1/2 z-[1001] w-full max-w-[520px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border-0 bg-white/90 shadow-xl backdrop-blur-xl p-0 focus:outline-none"
        >
          {/* 顶部标题 */}
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-600 px-6 py-4 text-white">
            <DialogHeader className="space-y-1">
              <DialogTitle className="text-xl font-semibold">
                Stake Funds
              </DialogTitle>
              <DialogDescription className="!text-white/90">
                Stake to earn {(apy * 100).toFixed(1)}% APY
              </DialogDescription>
            </DialogHeader>
          </div>

          {/* 中部输入区 */}
          <div className="px-6 py-5 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="stake-amount" className="text-sm">
                Stake Amount
              </Label>
              <div className="relative">
                <NumericFormat
                  id="stake-amount"
                  customInput={Input} // 使用 shadcn Input 样式
                  className="pr-16 text-base h-11"
                  placeholder="0.00"
                  allowNegative={false}
                  allowLeadingZeros={false}
                  decimalScale={2} // USDC 2 位小数
                  thousandSeparator={false}
                  inputMode="decimal"
                  value={Number.isFinite(amount) && amount > 0 ? amount : ""}
                  onValueChange={(v) => {
                    const num = v.floatValue ?? 0;
                    setAmount(Number.isFinite(num) ? num : 0);
                  }}
                  onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
                    if (["e", "E", "+", "-"].includes(e.key))
                      e.preventDefault();
                  }}
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground pointer-events-none">
                  {symbol}
                </span>
              </div>
            </div>

            {/* 底部预览 */}
            <div className="rounded-xl border bg-muted/30 px-4 py-3 flex items-center justify-between text-sm">
              <div>
                <div className="text-muted-foreground">Expected APY</div>
                <div className="font-medium">{(apy * 100).toFixed(1)}%</div>
              </div>
              <div className="text-right">
                <div className="text-muted-foreground">
                  Expected monthly return
                </div>
                <div className="font-medium">
                  ~{monthly.toFixed(2)} {symbol}
                </div>
              </div>
            </div>
          </div>

          {/* 底部按钮 */}
          <DialogFooter className="px-6 pb-6 pt-2 flex gap-3">
            <DialogClose asChild>
              <Button variant="secondary" className="flex-1 h-11">
                Cancel
              </Button>
            </DialogClose>
            <DialogClose asChild>
              <Button
                className="flex-1 h-11 bg-emerald-600 hover:bg-emerald-700"
                disabled={!Number.isFinite(amount) || amount <= 0}
                onClick={() => onConfirm?.(amount)}
              >
                Confirm Stake
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  );
}
