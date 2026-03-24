
import React, { useState } from 'react';
import {
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Link,
  AppBar,
  Toolbar,
  Snackbar,
  Alert,
} from '@mui/material';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import BubbleChartIcon from '@mui/icons-material/BubbleChart';

const Login: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post('http://127.0.0.1:8000/login', {
        username,
        password,
      });

      const { access_token, refresh_token, user_id, username: uname } = response.data;

      localStorage.setItem('access_token', access_token);
      localStorage.setItem('refresh_token', refresh_token);
      localStorage.setItem('user_id', user_id);
      localStorage.setItem('username', uname);

      setSnackbarSeverity('success');
      setSnackbarMessage('Login successful! Redirecting...');
      setSnackbarOpen(true);
    } catch (error: any) {
      const errorMsg =
        error.response?.data?.detail || error.message || 'Login failed. Please try again.';
      setSnackbarSeverity('error');
      setSnackbarMessage(errorMsg);
      setSnackbarOpen(true);
    }
  };

  const handleSnackbarClose = (
    event?: React.SyntheticEvent | Event,
    reason?: string
  ) => {
    if (reason === 'clickaway') return;

    setSnackbarOpen(false);

    if (snackbarSeverity === 'success') {
      navigate('/');
    }
  };

  return (
    <>
      {/* Header */}
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          bgcolor: '#fff',
          borderBottom: '1px solid #e0e0e0',
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'center' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <BubbleChartIcon sx={{ color: '#1e0acc', mr: 1 }} />
            <Typography
              variant="h6"
              component={RouterLink}
              to="/"
              sx={{ color: '#1e0acc', fontWeight: 'bold', textDecoration: 'none' }}
            >
              Mediverse
            </Typography>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Login Form */}
      <Box
        sx={{
          minHeight: '90vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          pt: 8,
        }}
      >
        <Paper
          elevation={6}
          sx={{
            display: 'flex',
            flexDirection: 'row',
            borderRadius: 3,
            width: '1000px',
            overflow: 'hidden',
            height: '80%',
            mx: 2,
          }}
        >
          {/* Left - Image */}
          <Box
            sx={{
              flex: 1,
              backgroundColor: '#f6f9ff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <img
              src="/assets/medi_verse_mockup_image-24.png"
              alt="Illustration"
              style={{ width: '100%', height: 'auto' }}
            />
          </Box>

          {/* Right - Form */}
          <Box
            sx={{
              flex: 1,
              p: 4,
              backgroundColor: '#fff',
            }}
          >
            <Typography component="h1" variant="h4" sx={{ textAlign: 'center', mt: 1 }}>
              Log in
            </Typography>

            <label htmlFor="username" style={{ fontWeight: 'bold' }}>
              Username
            </label>
            <TextField
              margin="normal"
              fullWidth
              id="username"
              label="Enter your username"
              variant="outlined"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              sx={{ mb: 4, bgcolor: '#f6f9ff' }}
            />

            <label htmlFor="password" style={{ fontWeight: 'bold' }}>
              Password
            </label>
            <TextField
              margin="normal"
              fullWidth
              id="password"
              label="Password"
              type="password"
              variant="outlined"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              sx={{ bgcolor: '#f6f9ff' }}
            />

            <Button
              type="submit"
              fullWidth
              variant="contained"
              onClick={handleLogin}
              sx={{ mt: 3, mb: 2, p: 2, backgroundColor: '#090083' }}
            >
              Log in
            </Button>

            <Typography variant="body2">
              Not a Member Yet?{' '}
              <Link
                component={RouterLink}
                to="/signup"
                underline="hover"
                style={{ fontWeight: 'bold' }}
              >
                Sign Up now
              </Link>
            </Typography>
          </Box>
        </Paper>
      </Box>

      {/* Snackbar */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={1500}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 6 }} // Adjust top margin if you want to reduce space from top
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
          variant="filled"
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Login;
