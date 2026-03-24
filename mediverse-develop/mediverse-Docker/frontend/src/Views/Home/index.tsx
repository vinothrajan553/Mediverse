import React from 'react';
import { Link } from 'react-router-dom';
import { Container, Typography, Button, Box } from '@mui/material';

const Home: React.FC = () => {
  return (
    <Container
      maxWidth="sm"
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '85vh', // Make it take up the full viewport height
        textAlign: 'center',
        padding: (theme) => theme.spacing(4),
      }}
    >
      {/* Optional Header (if you want one) */}
      {/* <Box sx={{ mb: 4 }}>
        <Typography variant="h6" component="div">
          Your Brand/Logo
        </Typography>
      </Box> */}

      {/* Main Content */}
      <Box>
        {/* Placeholder for the three circles */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            mb: 2,
          }}
        >
          <Box
            sx={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              backgroundColor: '#a7bfe8', // Example color
              margin: '20px 5px',
            }}
          />
          <Box
            sx={{
              width: '30px',
              height: '30px',
              borderRadius: '50%',
              backgroundColor: '#8ea0e2', // Example color
              margin: '0 5px',
            }}
          />
          <Box
            sx={{
              width: '20px',
              height: '20px',
              borderRadius: '50%',
              backgroundColor: '#a7bfe8', // Example color
              margin: '20px 5px',
            }}
          />
        </Box>

        <Typography variant="h3" component="h1" color="darkblue" style={{ fontWeight: 'bold' }} gutterBottom>
          Mediverse
        </Typography>
        <Typography variant="subtitle1" color="textSecondary" paragraph sx={{ paddingLeft: 4, paddingRight: 4}}>
  Creating clear and structured notes is simple with our smart templates and AI-powered suggestions—helping healthcare professionals document quickly and accurately.
</Typography>
{/* 
        <Button variant="contained" style={{ background: 'darkblue' }}
 size="large">
          + Generate
        </Button> */}
        <Button
      component={Link}
      to="/mediverse"
      variant="contained"
      style={{ background: 'darkblue' }}
      size="large"
    >
      + Generate
    </Button>
      </Box>
    </Container>
  );
};

export default Home;