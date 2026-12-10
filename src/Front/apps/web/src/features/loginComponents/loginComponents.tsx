"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import LoginIcon from "@mui/icons-material/Login";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { toast } from "react-toastify";
import { useServices } from "@/core/di/ServiceProvider";
import { useAuth } from "@/providers/AuthProvider";
import { extractErrorMessage } from "@/domain/formatters";
import { PROTECTED_ROUTES } from "@/routes/appPrivateRoutes";

export default function LoginPage() {
  const router = useRouter();
  const { auth } = useServices();
  const { setSession } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const session = await auth.login({ email: email.trim(), password });
      setSession(session);
      toast.success("Welcome back to Lynxus Task!");
      router.replace(PROTECTED_ROUTES.DASHBOARD);
    } catch (err) {
      const message = extractErrorMessage(err, "Invalid email or password.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "linear-gradient(135deg, #1e1b4b 0%, #312e81 48%, #5b21b6 100%)",
        p: { xs: 2, md: 4 },
      }}
    >
      <Container maxWidth="lg">
        <Paper
          elevation={24}
          sx={{
            overflow: "hidden",
            borderRadius: 4,
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1.05fr 1fr" },
          }}
        >
          {/* Brand Showcase Panel */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              p: 5,
              color: "#ffffff",
              background: "linear-gradient(160deg, #4f46e5 0%, #7c3aed 100%)",
            }}
          >
            <Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 4 }}>
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2.5,
                    bgcolor: "rgba(255,255,255,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                  }}
                >
                  LX
                </Box>
                <Typography variant="h6" fontWeight={700}>
                  Lynxus Task
                </Typography>
              </Box>

              <Typography variant="h3" fontWeight={800} sx={{ mb: 2, lineHeight: 1.2 }}>
                Ship projects faster with AI clarity.
              </Typography>
              <Typography variant="body1" sx={{ opacity: 0.9, mb: 4 }}>
                Organize collaborative projects, Kanban boards, team assignments, and live AI risk insights in one place.
              </Typography>

              <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
                {[
                  "Kanban Board & Drag-and-Drop Task Views",
                  "Built-in Lynxus AI Copilot & Task Breakdown",
                  "Real-time Project Progress & Team Collaboration",
                ].map((feature) => (
                  <Box key={feature} sx={{ display: "flex", alignItems: "center", gap: 1.25 }}>
                    <CheckCircleOutlineIcon fontSize="small" />
                    <Typography variant="body2" fontWeight={500}>
                      {feature}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>

            <Box
              sx={{
                p: 2,
                borderRadius: 2.5,
                bgcolor: "rgba(255,255,255,0.14)",
                display: "flex",
                alignItems: "center",
                gap: 1.25,
              }}
            >
              <AutoAwesomeIcon fontSize="small" />
              <Typography variant="caption">
                Powered by SOLID Clean Architecture & Lynxus AI Engine
              </Typography>
            </Box>
          </Box>

          {/* Login Form */}
          <Box sx={{ p: { xs: 3.5, sm: 5 }, bgcolor: "#ffffff" }}>
            <Typography variant="h4" fontWeight={800} sx={{ mb: 0.75 }}>
              Sign in
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3.5 }}>
              Enter your workspace credentials to continue.
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5 }}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleLogin} sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
              <TextField
                fullWidth
                label="Email address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@lynxus.com"
                disabled={loading}
              />

              <TextField
                fullWidth
                label="Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                disabled={loading}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <LoginIcon />}
                sx={{ py: 1.4, mt: 0.5 }}
              >
                {loading ? "Signing in..." : "Sign in"}
              </Button>

              <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 1 }}>
                Don&apos;t have an account?{" "}
                <MuiLink component={Link} href="/register" fontWeight={700} underline="hover">
                  Create an account
                </MuiLink>
              </Typography>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
