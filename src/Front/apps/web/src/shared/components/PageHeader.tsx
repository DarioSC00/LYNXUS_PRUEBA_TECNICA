"use client";

import React from "react";
import Link from "next/link";
import { Box, Breadcrumbs, Typography, Link as MuiLink } from "@mui/material";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode;
}

export function PageHeader({ title, subtitle, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <Box sx={{ mb: 3.5 }}>
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs sx={{ mb: 1.5, fontSize: "0.85rem" }}>
          {breadcrumbs.map((crumb, idx) =>
            crumb.href ? (
              <MuiLink
                key={`${crumb.label}-${idx}`}
                component={Link}
                href={crumb.href}
                underline="hover"
                color="text.secondary"
              >
                {crumb.label}
              </MuiLink>
            ) : (
              <Typography key={`${crumb.label}-${idx}`} color="text.primary" fontSize="0.85rem" fontWeight={500}>
                {crumb.label}
              </Typography>
            )
          )}
        </Breadcrumbs>
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: "text.primary" }}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
        {actions && <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>{actions}</Box>}
      </Box>
    </Box>
  );
}
