import { atom } from "jotai";

export type UserInfo = {
  userId: string;
  name: string;
  address: string;
} | null;

export const userAtom = atom<UserInfo>(null);
