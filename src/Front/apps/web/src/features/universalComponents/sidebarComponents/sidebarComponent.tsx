"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Avatar,
  Box,
  Chip,
  Divider,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import FolderIcon from "@mui/icons-material/Folder";
import AssignmentIcon from "@mui/icons-material/Assignment";
import PeopleIcon from "@mui/icons-material/People";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import { SIDEBAR_NAV_ITEMS, type ProtectedNavItem } from "@/routes/appPrivateRoutes";

export const SIDEBAR_WIDTH = 256;

interface SidebarComponentProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

function NavIcon({ iconKey }: { iconKey: ProtectedNavItem["iconKey"] }) {
  switch (iconKey) {
    case "dashboard":
      return <DashboardIcon fontSize="small" />;
    case "project":
      return <FolderIcon fontSize="small" />;
    case "task":
      return <AssignmentIcon fontSize="small" />;
    case "user":
      return <PeopleIcon fontSize="small" />;
    case "ai":
      return <AutoAwesomeIcon fontSize="small" />;
  }
}

export default function SidebarComponent({
  mobileOpen = false,
  onMobileClose,
}: SidebarComponentProps) {
  const pathname = usePathname() || "";

  const drawerContent = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: "linear-gradient(180deg, #1e1b4b 0%, #312e81 55%, #4c1d95 100%)",
        color: "#ffffff",
      }}
    >
      {/* Brand */}
      <Box sx={{ px: 2.5, py: 3, display: "flex", alignItems: "center", gap: 1.75 }}>
        <Avatar
          sx={{
            width: 42,
            height: 42,
            borderRadius: 2.5,
            background: "linear-gradient(135deg, #818cf8 0%, #c084fc 100%)",
            fontWeight: 800,
            fontSize: "1rem",
            boxShadow: "0 4px 14px rgba(129, 140, 248, 0.45)",
          }}
        >
          LX
        </Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
            Lynxus Task
          </Typography>
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.68)" }}>
            Collaborative AI Suite
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ borderColor: "rgba(255, 255, 255, 0.1)" }} />

      {/* Nav Items */}
      <List sx={{ px: 1.75, py: 2.5, flex: 1 }}>
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <ListItem key={item.href} disablePadding sx={{ mb: 0.75 }}>
              <ListItemButton
                component={Link}
                href={item.href}
                onClick={onMobileClose}
                selected={isActive}
                sx={{
                  borderRadius: 2.5,
                  py: 1.15,
                  px: 1.5,
                  color: "rgba(255,255,255,0.85)",
                  transition: "all 0.2s ease",
                  "&.Mui-selected": {
                    bgcolor: "rgba(255, 255, 255, 0.16)",
                    color: "#ffffff",
                    boxShadow: "inset 3px 0 0 #a5b4fc",
                    "&:hover": {
                      bgcolor: "rgba(255, 255, 255, 0.22)",
                    },
                  },
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.08)",
                    color: "#ffffff",
                  },
                }}
              >
                <ListItemIcon sx={{ color: "inherit", minWidth: 36 }}>
                  <NavIcon iconKey={item.iconKey} />
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: "0.92rem",
                    fontWeight: isActive ? 700 : 500,
                  }}
                />
                {item.badge && (
                  <Chip
                    label={item.badge}
                    size="small"
                    sx={{
                      height: 20,
                      fontSize: "0.68rem",
                      fontWeight: 700,
                      bgcolor: "rgba(192, 132, 252, 0.28)",
                      color: "#f3e8ff",
                      border: "1px solid rgba(216, 180, 254, 0.4)",
                    }}
                  />
                )}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            p: 1.75,
            borderRadius: 2.5,
            bgcolor: "rgba(255,255,255,0.08)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <Typography variant="caption" fontWeight={700} display="block">
            Lynxus Workspace v2.0
          </Typography>
          <Typography variant="caption" sx={{ color: "rgba(255,255,255,0.68)" }}>
            Clean SOLID Architecture
          </Typography>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box component="nav" sx={{ width: { md: SIDEBAR_WIDTH }, flexShrink: { md: 0 } }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onMobileClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", md: "none" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
            borderRight: "none",
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop Drawer */}
      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: "none", md: "block" },
          "& .MuiDrawer-paper": {
            width: SIDEBAR_WIDTH,
            boxSizing: "border-box",
            borderRight: "none",
          },
        }}
      >
        {drawerContent}
      </Drawer>
    </Box>
  );
}
