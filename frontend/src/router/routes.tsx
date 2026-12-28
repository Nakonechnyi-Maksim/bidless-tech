import { createBrowserRouter, RouterProvider } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/Login";
import Register from "../pages/Register";
import MainLayouts from "../layouts/MainLayouts";
import Main from "../pages/Main";
import Profile from "../pages/Profile";
import TopicPage from "../pages/TopicPage";
import ProtectedRoute from "./ProtectedRoute";
import FallBack from "../pages/FallBack";

const router = createBrowserRouter([
  // Публичные
  {
    path: "/",
    element: <LandingPage />,
    errorElement: <FallBack error="500" />,
  },
  {
    path: "/login",
    element: <LoginPage />,
    errorElement: <FallBack error="500" />,
  },
  {
    path: "/register",
    element: <Register />,
    errorElement: <FallBack error="500" />,
  },

  // Защищённые
  {
    element: <ProtectedRoute />,
    errorElement: <FallBack error="500" />,
    children: [
      {
        element: <MainLayouts />,
        errorElement: <FallBack error="500" />,
        children: [
          { path: "/main", element: <Main /> },
          { path: "/profile", element: <Profile /> },
          { path: "/topics/:id", element: <TopicPage /> },
        ],
      },
    ],
  },

  // 404
  { path: "*", element: <FallBack error="404" /> },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}
