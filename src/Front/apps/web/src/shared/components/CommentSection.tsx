"use client";

import React, { useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import SendIcon from "@mui/icons-material/Send";
import type { Comment } from "@/domain/types";
import { formatDate, getInitials } from "@/domain/formatters";
import ConfirmDialog from "@/features/universalComponents/confirmUniversalComponent/ConfirmDialog";

interface CommentSectionProps {
  comments: Comment[];
  loading: boolean;
  currentUserId?: number | null;
  placeholder?: string;
  onCreate: (body: string) => Promise<void>;
  onDelete: (commentId: number) => Promise<void>;
}

/**
 * Shared comment feed component used by both ProjectDetailModal and TaskDetailModal
 * (eliminates duplicated comment UI & confirmation state).
 */
export function CommentSection({
  comments,
  loading,
  currentUserId,
  placeholder = "Write a comment...",
  onCreate,
  onDelete,
}: CommentSectionProps) {
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = body.trim();
    if (!trimmed) return;
    setSubmitting(true);
    try {
      await onCreate(trimmed);
      setBody("");
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (pendingDeleteId === null) return;
    const idToDelete = pendingDeleteId;
    setPendingDeleteId(null);
    await onDelete(idToDelete);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%", bgcolor: "#f8fafc" }}>
      <Box component="form" onSubmit={handleSubmit} sx={{ p: 2.5, borderBottom: "1px solid #e2e8f0" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
          <ChatBubbleOutlineIcon sx={{ color: "primary.main", fontSize: 20 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            Comments
          </Typography>
          <Chip label={comments.length} size="small" color="primary" />
        </Box>

        <TextField
          fullWidth
          multiline
          rows={2}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder={placeholder}
          disabled={submitting}
          sx={{ mb: 1.25 }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={submitting || !body.trim()}
          endIcon={submitting ? <CircularProgress size={16} color="inherit" /> : <SendIcon />}
        >
          {submitting ? "Posting..." : "Post Comment"}
        </Button>
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", p: 2.5 }}>
        {loading ? (
          <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", py: 5 }}>
            <CircularProgress size={28} />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5 }}>
              Loading comments...
            </Typography>
          </Box>
        ) : comments.length === 0 ? (
          <Box sx={{ textAlign: "center", py: 6 }}>
            <ChatBubbleOutlineIcon sx={{ fontSize: 40, color: "#cbd5e1", mb: 1 }} />
            <Typography variant="body2" fontWeight={600} color="text.secondary">
              No comments yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Start the conversation above.
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
            {comments.map((comment) => {
              const authorLabel =
                comment.author?.name ||
                comment.author?.email ||
                (comment.author_id ? `User #${comment.author_id}` : "Team Member");
              const canDelete =
                currentUserId != null &&
                (comment.author?.id === currentUserId || comment.author_id === currentUserId);

              return (
                <Paper
                  key={comment.id}
                  elevation={0}
                  sx={{ p: 2, border: "1px solid #e2e8f0", bgcolor: "#ffffff" }}
                >
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                      <Avatar
                        sx={{
                          width: 30,
                          height: 30,
                          fontSize: "0.75rem",
                          fontWeight: 700,
                          bgcolor: "primary.main",
                        }}
                      >
                        {getInitials(comment.author?.name, comment.author?.email)}
                      </Avatar>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {authorLabel}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatDate(comment.created_at, true)}
                        </Typography>
                      </Box>
                    </Box>
                    {canDelete && (
                      <IconButton
                        size="small"
                        aria-label="Delete comment"
                        onClick={() => setPendingDeleteId(comment.id)}
                        sx={{ color: "error.main" }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    )}
                  </Box>
                  <Divider sx={{ my: 1.25 }} />
                  <Typography variant="body2" sx={{ color: "text.primary", whiteSpace: "pre-wrap" }}>
                    {comment.body}
                  </Typography>
                </Paper>
              );
            })}
          </Box>
        )}
      </Box>

      <ConfirmDialog
        open={pendingDeleteId !== null}
        onClose={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Comment"
        message="Are you sure you want to delete this comment? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
      />
    </Box>
  );
}
