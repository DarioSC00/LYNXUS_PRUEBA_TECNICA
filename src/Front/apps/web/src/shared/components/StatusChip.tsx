"use client";

import React from "react";
import { Chip } from "@mui/material";
import { getStatusMetadata } from "@/domain/formatters";

interface StatusChipProps {
  status?: string;
  size?: "small" | "medium";
}

export function StatusChip({ status, size = "small" }: StatusChipProps) {
  const meta = getStatusMetadata(status);
  return (
    <Chip
      label={meta.label}
      size={size}
      sx={{
        bgcolor: meta.bgColor,
        color: meta.textColor,
        border: `1px solid ${meta.borderColor}`,
        fontWeight: 600,
        fontSize: size === "small" ? "0.75rem" : "0.825rem",
      }}
    />
  );
}
