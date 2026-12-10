"use client";

import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Chip,
  CircularProgress,
  Container,
  InputAdornment,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import PersonIcon from "@mui/icons-material/Person";
import SearchIcon from "@mui/icons-material/Search";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import type { User } from "@/domain/types";
import { extractErrorMessage, formatDate, getInitials } from "@/domain/formatters";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState } from "@/shared/components/EmptyState";
import { PaginationBar } from "@/shared/components/PaginationBar";
import UserDetail from "./userDetail";

export default function UserList() {
  const { users: userRepo } = useServices();

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const pageSize = 6;

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await userRepo.list({ query, page: currentPage, pageSize });
        if (!active) return;
        setUsers(res.items);
        setTotalItems(res.total);
      } catch (err) {
        if (!active) return;
        toast.error(extractErrorMessage(err, "Could not load users."));
        setUsers([]);
        setTotalItems(0);
      } finally {
        if (active) setLoading(false);
      }
    }, 180);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [userRepo, query, currentPage]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="Team Members"
        subtitle={loading ? "Loading team..." : `${totalItems} registered member${totalItems !== 1 ? "s" : ""}`}
        breadcrumbs={[
          { label: "Dashboard", href: PROTECTED_ROUTES.DASHBOARD },
          { label: "Team" },
        ]}
      />

      <Paper elevation={0} sx={{ mb: 3, p: 2, border: "1px solid #e2e8f0" }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search team members by name or email..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCurrentPage(1);
          }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : users.length === 0 ? (
        <EmptyState
          icon={<PersonIcon />}
          title="No team members found"
          description={
            query
              ? "Try a different name or email query."
              : "Users appear here once they register in Lynxus Task."
          }
        />
      ) : (
        <>
          <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #e2e8f0" }}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Member</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Registered</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((member) => {
                  const isActive = member.is_active !== false;
                  return (
                    <TableRow
                      key={member.id}
                      hover
                      onClick={() => setSelectedId(member.id)}
                      sx={{ cursor: "pointer" }}
                    >
                      <TableCell>
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.75 }}>
                          <Avatar
                            sx={{
                              background: "linear-gradient(135deg, #6366f1 0%, #7c3aed 100%)",
                              width: 40,
                              height: 40,
                              fontWeight: 700,
                              fontSize: "0.875rem",
                            }}
                          >
                            {getInitials(member.name, member.email)}
                          </Avatar>
                          <Box>
                            <Typography variant="body1" fontWeight={600}>
                              {member.name || "Unnamed User"}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              {member.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={isActive ? "Active" : "Inactive"}
                          color={isActive ? "success" : "default"}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="text.secondary">
                          {formatDate(member.created_at)}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>

          <PaginationBar
            currentPage={currentPage}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            disabled={loading}
          />
        </>
      )}

      <UserDetail
        userId={selectedId}
        open={selectedId !== null}
        onClose={() => setSelectedId(null)}
      />
    </Container>
  );
}
