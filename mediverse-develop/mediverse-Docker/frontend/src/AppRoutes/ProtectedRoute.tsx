// // src/routes/ProtectedRoute.tsx
// import React from 'react';
// import { Navigate } from 'react-router-dom';

// const ProtectedRoute = (Component: React.ComponentType) => {
//   const token = localStorage.getItem('refresh_token');

//   const WrappedComponent: React.FC = () => {
//     return token ? <Component /> : <Navigate to="/login" replace />;
//   };

//   return WrappedComponent;
// };

// export default ProtectedRoute;

import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = (Component: React.ComponentType) => {
  const WrappedComponent = () => {
    const token = localStorage.getItem('access_token');

    if (!token) {
      return <Navigate to="/login" replace />;
    }

    return <Component />;
  };

  return WrappedComponent;
};

export default ProtectedRoute;
