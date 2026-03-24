
import Login from "../component/Login";
import Signup from "../component/Signup";
import SoapNoteGenerator from "../Views/AudiotoSoap";
import Home from "../Views/Home";
import ProtectedRoute from "./ProtectedRoute";

interface Route {
  path: string;
  element: React.ComponentType;
}

const routes: Route[] = [
  { path: "/", element: ProtectedRoute(Home) }, // Public
  { path: "/mediverse", element: ProtectedRoute(SoapNoteGenerator) }, // 🔒 Protected
  { path: "/login", element:  Login },
  { path: "/signup", element: Signup }
];

export default routes;
