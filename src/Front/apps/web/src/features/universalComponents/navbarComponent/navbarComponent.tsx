"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  AppBar,
  Avatar,
  Box,
  Breadcrumbs,
  Button,
  Divider,
  IconButton,
  Link as MuiLink,
  ListItemIcon,
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { ROUTE_TITLES } from "@/routes/appRoutes";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { useAuth } from "@/providers/AuthProvider";
import { getInitials } from "@/domain/formatters";

interface NavbarComponentProps {
  onOpenMobileMenu?: () => void;
  onOpenAI?: () => void;
}

export default function NavbarComponent({
  onOpenMobileMenu,
  onOpenAI,
}: NavbarComponentProps) {
  const router = useRouter();
  const pathname = usePathname() || "/";
  const { user, logout } = useAuth();

  const parts = pathname.split("/").filter(Boolean);
  const pageKey = parts.length ? `/${parts[0]}` : "/dashboard";
  const pageTitle =
    ROUTE_TITLES[pageKey] ??
    (parts.length ? parts[0].charAt(0).toUpperCase() + parts[0].slice(1) : "Dashboard");

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const menuOpen = Boolean(anchorEl);

  const displayName = user?.name || user?.email || "Workspace User";
  const displayEmail = user?.email || "";
  const initials = getInitials(user?.name, user?.email);

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        bgcolor: "rgba(255, 255, 255, 0.9)",
        backdropFilter: "blur(10px)",
        borderBottom: "1px solid",
        borderColor: "divider",
        color: "text.primary",
      }}
    >
      <Toolbar sx={{ justifyContent: "space-between", minHeight: 68, px: { xs: 2, sm: 3 } }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <IconButton
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            <MenuIcon />
          </IconButton>

          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
              {pageTitle}
            </Typography>
            <Breadcrumbs separator="/" sx={{ fontSize: "0.78rem" }}>
              <MuiLink
                component={Link}
                href={PROTECTED_ROUTES.DASHBOARD}
                underline="hover"
                color="text.secondary"
              >
                Home
              </MuiLink>
              <Typography color="text.primary" sx={{ fontSize: "0.78rem", fontWeight: 500 }}>
                {pageTitle}
              </Typography>
            </Breadcrumbs>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Button
            variant="outlined"
            size="small"
            startIcon={<AutoAwesomeIcon sx={{ fontSize: 18 }} />}
            onClick={onOpenAI}
            sx={{
              borderColor: "rgba(99, 102, 241, 0.35)",
              color: "primary.dark",
              bgcolor: "rgba(99, 102, 241, 0.06)",
              "&:hover": {
                borderColor: "primary.main",
                bgcolor: "rgba(99, 102, 241, 0.12)",
              },
            }}
          >
            <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>
              Lynxus AI
            </Box>
            <Box component="span" sx={{ display: { xs: "inline", sm: "none" } }}>
              AI
            </Box>
          </Button>

          <Button
            onClick={(e) => setAnchorEl(e.currentTarget)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.25,
              px: 1.25,
              py: 0.75,
              borderRadius: 2.5,
              color: "text.primary",
              "&:hover": { bgcolor: "action.hover" },
            }}
          >
            <Avatar
              sx={{
                width: 34,
                height: 34,
                background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)",
                fontSize: "0.8rem",
                fontWeight: 700,
              }}
            >
              {initials}
            </Avatar>
            <Box sx={{ textAlign: "left", display: { xs: "none", sm: "block" } }}>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {displayName}
              </Typography>
              {displayEmail && (
                <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
                  {displayEmail}
                </Typography>
              )}
            </Box>
            <KeyboardArrowDownIcon fontSize="small" color="action" />
          </Button>

          <Menu
            anchorEl={anchorEl}
            open={menuOpen}
            onClose={() => setAnchorEl(null)}
            onClick={() => setAnchorEl(null)}
            PaperProps={{
              elevation: 8,
              sx: { minWidth: 220, mt: 1, borderRadius: 2.5 },
            }}
            transformOrigin={{ horizontal: "right", vertical: "top" }}
            anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          >
            <Box sx={{ px: 2, py: 1.5, borderBottom: "1px solid", borderColor: "divider" }}>
              <Typography variant="body2" fontWeight={700}>
                {displayName}
              </Typography>
              {displayEmail && (
                <Typography variant="caption" color="text.secondary">
                  {displayEmail}
                </Typography>
              )}
            </Box>

            <MenuItem onClick={() => router.push(PROTECTED_ROUTES.PROFILE)}>
              <ListItemIcon>
                <PersonIcon fontSize="small" />
              </ListItemIcon>
              My Profile
            </MenuItem>

            <MenuItem onClick={() => router.push(PROTECTED_ROUTES.AI)}>
              <ListItemIcon>
                <AutoAwesomeIcon fontSize="small" color="primary" />
              </ListItemIcon>
              AI Insights
            </MenuItem>

            <Divider />

            <MenuItem onClick={logout} sx={{ color: "error.main" }}>
              <ListItemIcon>
                <LogoutIcon fontSize="small" sx={{ color: "error.main" }} />
              </ListItemIcon>
              Sign Out
            </MenuItem>
          </Menu>
        </Box>
      </Toolbar>
    </AppBar>
  );
}
