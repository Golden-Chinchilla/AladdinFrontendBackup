"use client";

import { BaseWalletCard } from "./BaseWalletCard";

export function FundsWalletCard() {
  return (
    <BaseWalletCard
      title="Job Escrow Funds"
      balance="balance"
      currency="Pending ..."
      bgColor="bg-linear-to-r from-violet-400 to-violet-600"
    />
  );
}
