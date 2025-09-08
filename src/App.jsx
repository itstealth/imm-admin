import {
  BrowserRouter as Router,
  Route,
  Routes,
  Navigate,
  Outlet,
} from "react-router-dom";
import { useAuth } from "./contexts/AuthContext";
import Dashboard from "./pages/dashboard/Dashboard";
import ImageGallery from "./pages/dashboard/ImageGallery";
import Overview from "./pages/dashboard/Overview";
import Events from "./pages/dashboard/Events";
import Clubs from "./pages/dashboard/Clubs";
import { BreadcrumbProvider } from "./contexts/BreadcrumbContext";
import FacultyGallery from "./pages/dashboard/FacultyGallery";
import PlacementData from "./pages/dashboard/PlacementData";
import Research from "./pages/dashboard/Research";
import AwardGallery from "./pages/dashboard/AwardGallery";
import Recruiters from "./pages/dashboard/Recruiters";
import EduTour from "./pages/dashboard/EduTour";
import BannerManager from "./pages/dashboard/BannerManager";
import TestimonialGallery from "./pages/dashboard/TestimonialGallery";
import BrochureSubmissions from "./pages/dashboard/BrochureSubmissions";
import { LoginForm } from "./pages/auth/LoginForm";
import ContactSubmissions from "./pages/dashboard/ContactSubmissions";
import BBASubmissions from "./pages/dashboard/BBASubmissions";
import CareerManager from "./pages/dashboard/CareerManager";
import JobApplications from "./pages/dashboard/JobApplications";
import RecruitAndPartnerSubmissions from "./pages/dashboard/RecruitAndPartnerSubmissions";
import UserManagement from "./pages/dashboard/UserManagement";

// A wrapper for routes that should only be accessible to authenticated users
const ProtectedRoute = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? (
    <Dashboard>
      <Outlet />
    </Dashboard>
  ) : (
    <Navigate to="/login" replace />
  );
};

// A wrapper for the login route to redirect if already authenticated
const LoginRoute = () => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Navigate to="/" replace /> : <LoginForm />;
};

function App() {
  return (
    <BreadcrumbProvider>
      <Router>
        <Routes>
          {/* Publicly accessible login route */}
          <Route path="/login" element={<LoginRoute />} />

          {/* Protected routes wrapped by Dashboard */}
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Overview />} />
            <Route path="/gallery" element={<ImageGallery />} />
            <Route path="/research" element={<Research />} />
            <Route path="/events" element={<Events />} />
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/faculty" element={<FacultyGallery />} />
            <Route path="/placements" element={<PlacementData />} />
            <Route path="/award" element={<AwardGallery />} />
            <Route path="/recruiters" element={<Recruiters />} />
            <Route path="/edutour" element={<EduTour />} />
            <Route path="/banner" element={<BannerManager />} />
            <Route path="/testimonial" element={<TestimonialGallery />} />
            <Route
              path="/brochure-submissions"
              element={<BrochureSubmissions />}
            />
            <Route
              path="/contact-submissions"
              element={<ContactSubmissions />}
            />
            <Route
              path="/bba-submissions"
              element={<BBASubmissions />}
            />
            <Route path="/career-manager" element={<CareerManager />} />
            <Route path="/job-applications" element={<JobApplications />} />
            <Route
              path="/recruit-and-partner"
              element={<RecruitAndPartnerSubmissions />}
            />
            <Route path="/users" element={<UserManagement />} />
          </Route>
        </Routes>
      </Router>
    </BreadcrumbProvider>
  );
}

export default App;
