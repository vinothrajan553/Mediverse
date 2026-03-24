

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
  Alert as MuiAlert,
} from '@mui/material';
import BubbleChartIcon from '@mui/icons-material/BubbleChart';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import axios from 'axios';

// Placeholder for UserIcon (replace with your actual image path)
import UserIcon from '/assets/medi_verse_mockup_25.png'; // Update this path

const Alert = React.forwardRef(function Alert(props: any, ref: any) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const Signup: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<'success' | 'error'>('success');
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Reset errors
    setUsernameError('');
    setEmailError('');
    setPasswordError('');

    // Validation checks
    let hasError = false;

    if (!username) {
      setUsernameError('Please fill this field');
      hasError = true;
    } else if (username.length < 4) {
      setUsernameError('Username  at least 4 characters long');
      hasError = true;
    }

    if (!email) {
      setEmailError('Please fill this field');
      hasError = true;
    } else if (!email.includes('@')) {
      setEmailError('Please enter a valid email address ');
      hasError = true;
    }

    if (!password) {
      setPasswordError('Please fill this field');
      hasError = true;
    } else if (password.length < 6) {
      setPasswordError('Password must be at least 6 characters long');
      hasError = true;
    }

    if (hasError) {

      
      return;
    }

    try {
      const response = await axios.post('http://localhost:8000/register', {
        username,
        email,
        password,
      });

      const { access_token } = response.data;

      if (access_token) {
        localStorage.setItem('token', access_token);

        setSnackbarSeverity('success');
        setSnackbarMessage('Registration successful! Redirecting...');
        setSnackbarOpen(true);

        setUsername('');
        setEmail('');
        setPassword('');

        setTimeout(() => {
          navigate('/login');
        }, 1500);
      } else {
        setSnackbarSeverity('error');
        setSnackbarMessage('Registration failed, please try again.');
        setSnackbarOpen(true);
      }
    } catch (error: any) {
      setSnackbarSeverity('error');
      setSnackbarMessage(
        error.response?.data?.detail || 'Network error, please try again later.'
      );
      setSnackbarOpen(true);
    }
  };

  return (
    <>
      {/* AppBar Header */}
      <AppBar
        position="static"
        elevation={0}
        sx={{ bgcolor: '#fff', borderBottom: '1px solid #e0e0e0' }}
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

      {/* Signup Content */}
      <Box
        sx={{
          height: 'calc(90vh - 64px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 2,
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
          }}
        >
          {/* Form */}
          <Box
            sx={{ flex: 1, p: 4, backgroundColor: '#fff' }}
            component="form"
            onSubmit={handleSubmit}
          >
            <Typography component="h1" variant="h4" sx={{ mb: 4, mt: 6, textAlign: 'center' }}>
              Sign Up
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
              <Box sx={{ flex: 1 }}>
                <label htmlFor="username" style={{ fontWeight: 'bold' }}>Username</label>
                <TextField
                  id="username"
                  margin="normal"
                  fullWidth
                  label="Enter Username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  error={!!usernameError}
                />
                {usernameError && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                    {usernameError}
                  </Typography>
                )}
              </Box>
              <Box sx={{ flex: 1 }}>
                <label htmlFor="email" style={{ fontWeight: 'bold' }}>Email</label>
                <TextField
                  id="email"
                  margin="normal"
                  fullWidth
                  label="Enter Email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  error={!!emailError}
                />
                {emailError && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                    {emailError}
                  </Typography>
                )}
              </Box>
            </Box>

            <label htmlFor="password" style={{ fontWeight: 'bold' }}>Password</label>
            <TextField
              id="password"
              margin="normal"
              fullWidth
              label="Password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={!!passwordError}
            />
            {passwordError && (
              <Typography variant="caption" color="error" sx={{ mt: 0.5 }}>
                {passwordError}
              </Typography>
            )}

            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2, backgroundColor: '#090083', p: 1.5 }}
            >
              Sign up
            </Button>

            <Typography variant="body2">
              Already a member?{' '}
              <Link
                component="button"
                onClick={() => navigate('/login')}
                underline="hover"
                sx={{ fontWeight: 'bold', cursor: 'pointer' }}
              >
                Log in
              </Link>
            </Typography>
          </Box>

          {/* Right - Image */}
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
              src={UserIcon}
              alt="Illustration"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
          </Box>
        </Paper>
      </Box>

      {/* Snackbar Notification */}
      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{ mt: 8 }}
      >
        <Alert onClose={() => setSnackbarOpen(false)} severity={snackbarSeverity} sx={{ width: '100%' }}>
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Signup;