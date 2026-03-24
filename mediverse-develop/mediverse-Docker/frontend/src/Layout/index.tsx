// import React from "react";
// import { createTheme, ThemeProvider } from "@mui/material/styles";
// import AppRoutes from "../AppRoutes";
// import Header from "../component/Header";

// const theme = createTheme({
//   typography: {
//     fontFamily: "Poppins, sans-serif",
//   },
// });

// const Layout = () => {
//   return (
//     <ThemeProvider theme={theme}>
//       <div>
//         <Header />
//         <AppRoutes />
//       </div>
//     </ThemeProvider>
//   );
// };

// export default Layout;

import React from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { useLocation } from "react-router-dom";
import AppRoutes from "../AppRoutes";
import Header from "../component/Header";

const theme = createTheme({
  typography: {
    fontFamily: "Poppins, sans-serif",
  },
});

const Layout = () => {
  const location = useLocation();

  // Define routes where you DON'T want the header
  const hideHeaderRoutes = ["/login","/signup"];

  return (
    <ThemeProvider theme={theme}>
      <div>
        {!hideHeaderRoutes.includes(location.pathname) && <Header />}
        <AppRoutes />
      </div>
    </ThemeProvider>
  );
};

export default Layout;
