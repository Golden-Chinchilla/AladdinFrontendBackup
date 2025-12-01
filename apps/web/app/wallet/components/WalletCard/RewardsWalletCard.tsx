"use client";

import { Button } from "@aladdin/ui/components/button";
import { StakeFundsDialog } from "./StakeFundsDialog";
import { BaseWalletCard } from "./BaseWalletCard";
import { useUserAddress } from "../../hooks/useUserAddress";

export function RewardsWalletCard() {
  return (
    <BaseWalletCard
      title="Staking Rewards Wallet"
      balance="12,750.75 stUSDC"
      currency="APY: 8.5%"
      bgColor="bg-gradient-to-r from-emerald-500 to-emerald-700"
      footerActions={
        <>
          <StakeFundsDialog
            apy={0.085}
            symbol="USDC"
            trigger={
              <Button className="rounded-full px-4 py-1.5 bg-white/15 border border-white/20 text-white hover:bg-white/20">
                + Stake
              </Button>
            }
            onConfirm={(amt) => {
              console.log("confirm stake amount:", amt);
            }}
          />

          <Button className="rounded-full px-4 py-1.5 bg-white/15 border border-white/20 text-white hover:bg-white/20">
            - Unstake
          </Button>
        </>
      }
    />
  );
}
