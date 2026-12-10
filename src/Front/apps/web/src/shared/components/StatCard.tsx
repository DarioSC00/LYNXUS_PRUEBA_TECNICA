"use client";

import React from "react";
import { Card, CardContent, Box, Typography } from "@mui/material";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accentColor?: string;
  bgTint?: string;
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  accentColor = "#6366f1",
  bgTint = "rgba(99, 102, 241, 0.1)",
}: StatCardProps) {
  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        transition: "transform 0.2s ease, box-shadow 0.2s ease",
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: "0 10px 24px -8px rgba(15, 23, 42, 0.1)",
        },
      }}
    >
      <CardContent sx={{ p: 2.75 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: "text.secondary",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.04em",
              }}
            >
              {title}
            </Typography>
            <Typography variant="h4" sx={{ mt: 0.75, fontWeight: 700, color: "text.primary" }}>
              {value}
            </Typography>
            {subtitle && (
              <Typography variant="caption" sx={{ mt: 0.5, display: "block", color: "text.secondary" }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2.5,
              bgcolor: bgTint,
              color: accentColor,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
}
