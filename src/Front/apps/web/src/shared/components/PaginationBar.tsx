"use client";

import React from "react";
import { Box, Pagination, Typography } from "@mui/material";

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
  disabled = false,
}: PaginationBarProps) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", sm: "row" },
        alignItems: "center",
        justifyContent: "space-between",
        gap: 2,
        mt: 3,
        px: 1,
      }}
    >
      <Typography variant="body2" color="text.secondary">
        Showing <strong>{start}</strong> to <strong>{end}</strong> of <strong>{totalItems}</strong> results
      </Typography>

      <Pagination
        count={totalPages}
        page={currentPage}
        onChange={(_, page) => onPageChange(page)}
        disabled={disabled}
        color="primary"
        shape="rounded"
        showFirstButton
        showLastButton
      />
    </Box>
  );
}
