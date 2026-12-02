"use client";

import { createContext, useContext } from "react";
import { User } from "@/types";

export interface AdminAuthContextValue {
  user: User | null;
  refreshUser: () => Promise<User | null>;
}

export const AdminAuthContext = createContext<AdminAuthContextValue>({
  user: null,
  refreshUser: async () => null,
});

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
