import { RewardsWalletCard } from "./components/WalletCard/RewardsWalletCard";
import { FundsWalletCard } from "./components/WalletCard/FundsWalletCard";
import { AgentWalletCard } from "./components/WalletCard/AgentWalletCard";
import { WalletHeader } from "./components/WalletHeader";
import { AssetOverviewCard } from "./components/AssetsOverview";
import { AssetTrendsCard } from "./components/AssetsTrends";
import { RecentTransactionsCard } from "./components/RecentTransactions";

export default function Wallet() {
  return (
    <>
      <div>
        <WalletHeader />
        <section className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <AgentWalletCard />
          <FundsWalletCard />
          <RewardsWalletCard />
        </section>
        <section className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AssetOverviewCard />
          <AssetTrendsCard />
        </section>
        <section className="max-w-7xl mx-auto px-4 py-8">
          <RecentTransactionsCard />
        </section>
      </div>
    </>
  );
}
