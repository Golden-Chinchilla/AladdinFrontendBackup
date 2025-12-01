"use client";

import { useMemo } from "react";
import { useAtomValue } from "jotai";

import { userAtom } from "@/lib/atoms/user";

export function useUserAddress() {
  const userInfo = useAtomValue(userAtom);

  return useMemo(
    () => ({
      address: userInfo?.address ?? null,
      user: userInfo,
      isConnected: Boolean(userInfo?.address),
    }),
    [userInfo]
  );
}
