"use client";

import { useEffect, type ReactNode } from "react";
import { MantineProvider } from "@mantine/core";
import { Notifications } from "@mantine/notifications";
import { setApiErrorHandler } from "@/lib/api-error-handler";
import { notifications } from "@mantine/notifications";

import "@mantine/core/styles.css";
import "@mantine/notifications/styles.css";

export function MantineProviderWithNotifications({ children }: { children: ReactNode }) {
  useEffect(() => {
    setApiErrorHandler((message: string) => {
      notifications.show({
        message,
        color: "red",
        autoClose: 6000,
      });
    });
    return () => setApiErrorHandler(null);
  }, []);

  return (
    <MantineProvider defaultColorScheme="auto">
      <Notifications position="top-right" />
      {children}
    </MantineProvider>
  );
}
