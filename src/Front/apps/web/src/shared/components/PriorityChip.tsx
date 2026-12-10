"use client";

import React from "react";
import { Chip } from "@mui/material";
import { getPriorityMetadata } from "@/domain/formatters";

interface PriorityChipProps {
  priority?: string;
  size?: "small" | "medium";
}

export function PriorityChip({ priority, size = "small" }: PriorityChipProps) {
  const meta = getPriorityMetadata(priority);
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
