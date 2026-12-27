import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/Login";
import Register from "../pages/Register";
import MainLayouts from "../layouts/MainLayouts";
import Main from "../pages/Main";
import Profile from "../pages/Profile";
import TopicPage from "../pages/TopicPage";
import ProtectedRoute from "./ProtectedRoute";
import FallBack from "../pages/FallBack";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Публичные */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<Register />} />

        {/* Защищённые */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayouts />}>
            <Route path="/main" element={<Main />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/topics/:id" element={<TopicPage />} />
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="*" element={<FallBack error={""} />} />
      </Routes>
    </BrowserRouter>
  );
}
