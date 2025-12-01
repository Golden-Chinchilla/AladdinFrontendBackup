"use client";

import { PrivyProvider as BasePrivyProvider } from "@privy-io/react-auth";
import type { ReactNode } from "react";

const rawPrivyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID;

if (!rawPrivyAppId) {
  throw new Error("Missing NEXT_PUBLIC_PRIVY_APP_ID environment variable");
}

const PRIVY_APP_ID = rawPrivyAppId;

export function PrivyProvider({ children }: { children: ReactNode }) {
  return (
    <BasePrivyProvider
      appId={PRIVY_APP_ID}
      config={{
        loginMethods: ["wallet"],
        embeddedWallets: {
          ethereum: {
            createOnLogin: "users-without-wallets",
          },
        },
      }}
    >
      {children}
    </BasePrivyProvider>
  );
}
