"use client";

import { type ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
import { MantineProviderWithNotifications } from "@/components/mantine-provider";
import { SWRConfigProvider } from "@/lib/swr-config";
import { ThemeProvider } from "@/contexts/theme-context";
import { AuthProvider } from "@/contexts/auth-context";
import { WorkspaceProvider } from "@/contexts/workspace-context";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <ThemeProvider>
        <MantineProviderWithNotifications>
          <SWRConfigProvider>
            <AuthProvider>
              <WorkspaceProvider>{children}</WorkspaceProvider>
            </AuthProvider>
          </SWRConfigProvider>
        </MantineProviderWithNotifications>
      </ThemeProvider>
    </SessionProvider>
  );
}
