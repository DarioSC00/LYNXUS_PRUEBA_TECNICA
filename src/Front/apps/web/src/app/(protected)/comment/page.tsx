"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
} from "@mui/material";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import { useServices } from "@/core/di/ServiceProvider";
import type { Comment } from "@/domain/types";
import { formatDate, getInitials } from "@/domain/formatters";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";
import { PageHeader } from "@/shared/components/PageHeader";
import { EmptyState } from "@/shared/components/EmptyState";

interface EnrichedComment extends Comment {
  projectName: string;
}

export default function CommentPage() {
  const { projects } = useServices();
  const [comments, setComments] = useState<EnrichedComment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const list = await projects.list({ page: 1, pageSize: 20 });
        const perProject = await Promise.allSettled(
          list.items.map(async (proj) => {
            const items = await projects.getComments(proj.id);
            return items.map((c) => ({ ...c, projectName: proj.name }));
          })
        );

        if (!active) return;
        const merged: EnrichedComment[] = [];
        perProject.forEach((res) => {
          if (res.status === "fulfilled") merged.push(...res.value);
        });
        merged.sort((a, b) => {
          const da = a.created_at ? new Date(a.created_at).getTime() : 0;
          const db = b.created_at ? new Date(b.created_at).getTime() : 0;
          return db - da;
        });
        setComments(merged);
      } catch {
        if (active) setComments([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [projects]);

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <PageHeader
        title="Project Activity & Comments"
        subtitle="Recent discussions across all collaborative projects"
        breadcrumbs={[
          { label: "Dashboard", href: PROTECTED_ROUTES.DASHBOARD },
          { label: "Activity" },
        ]}
        actions={
          <Button component={Link} href={PROTECTED_ROUTES.PROJECTS} variant="contained">
            Open Projects
          </Button>
        }
      />

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : comments.length === 0 ? (
        <EmptyState
          icon={<ChatBubbleOutlineIcon />}
          title="No project comments yet"
          description="Open any project to start collaborating with your team."
          action={
            <Button component={Link} href={PROTECTED_ROUTES.PROJECTS} variant="contained">
              Browse Projects
            </Button>
          }
        />
      ) : (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {comments.map((comment) => (
            <Paper
              key={`${comment.projectName}-${comment.id}`}
              elevation={0}
              sx={{ p: 2.5, border: "1px solid #e2e8f0" }}
            >
              <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                  <Avatar sx={{ width: 34, height: 34, bgcolor: "primary.main", fontSize: "0.8rem" }}>
                    {getInitials(comment.author?.name, comment.author?.email)}
                  </Avatar>
                  <Box>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {comment.author?.name || comment.author?.email || "Team Member"}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      in <strong>{comment.projectName}</strong> · {formatDate(comment.created_at, true)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              <Typography variant="body2" color="text.primary" sx={{ pl: 6 }}>
                {comment.body}
              </Typography>
            </Paper>
          ))}
        </Box>
      )}
    </Container>
  );
}
