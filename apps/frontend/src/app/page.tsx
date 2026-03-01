"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getPendingInvitationToken } from "@/lib/invitation-storage";

export default function HomePage() {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (isLoading) return;
    if (isAuthenticated) {
      const pendingToken = getPendingInvitationToken();
      if (pendingToken) {
        router.replace(`/invitation?token=${pendingToken}&from_invitation=true`);
      } else {
        router.replace("/dashboard");
      }
    } else {
      router.replace("/login");
    }
  }, [isAuthenticated, isLoading, router]);
}
