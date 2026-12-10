"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, CircularProgress, Typography } from "@mui/material";
import SidebarComponent from "@/features/universalComponents/sidebarComponents/sidebarComponent";
import NavbarComponent from "@/features/universalComponents/navbarComponent/navbarComponent";
import { AICopilotDrawer } from "@/features/aiAssistant/AICopilotDrawer";
import { useAuth } from "@/providers/AuthProvider";

export default function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isHydrated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);

  useEffect(() => {
    if (isHydrated && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isHydrated, isAuthenticated, router]);

  if (!isHydrated || !isAuthenticated) {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          bgcolor: "background.default",
        }}
      >
        <CircularProgress size={32} />
        <Typography variant="body2" color="text.secondary">
          Verifying workspace session...
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <SidebarComponent
        mobileOpen={mobileMenuOpen}
        onMobileClose={() => setMobileMenuOpen(false)}
      />

      <Box sx={{ flexGrow: 1, minWidth: 0, display: "flex", flexDirection: "column" }}>
        <NavbarComponent
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onOpenAI={() => setAiDrawerOpen(true)}
        />

        <Box
          component="main"
          sx={{
            flexGrow: 1,
            bgcolor: "background.default",
            overflowX: "hidden",
          }}
        >
          {children}
        </Box>
      </Box>

      <AICopilotDrawer open={aiDrawerOpen} onClose={() => setAiDrawerOpen(false)} />
    </Box>
  );
}
