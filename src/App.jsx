import Dashboard from "./pages/dashboard/Dashboard";
import { BrowserRouter as Router, Route, Routes } from "react-router-dom";
import ImageGallery from "./pages/dashboard/ImageGallery";
import Events from "./pages/dashboard/Events";
import Clubs from "./pages/dashboard/Clubs";
import { BreadcrumbProvider } from "./contexts/BreadcrumbContext";
import FacultyGallery from "./pages/dashboard/FacultyGallery";
import PlacementGallery from "./pages/dashboard/PlacementData";
import Research from "./pages/dashboard/Research";
import AwardGallery from "./pages/dashboard/AwardGallery";
import Recruiters from "./pages/dashboard/Recruiters";
import EduTour from "./pages/dashboard/EduTour";
import BannerManager from "./pages/dashboard/BannerManager";
import TestimonialGallery from "./pages/dashboard/TestimonialGallery";
import BrochureSubmissions from "./pages/dashboard/BrochureSubmissions";
import { LoginForm } from "./pages/auth/LoginForm";
import ContactSubmissions from "./pages/dashboard/ContactSubmissions";
import CareerManager from "./pages/dashboard/CareerManager";
import JobApplications from "./pages/dashboard/JobApplications";
import RecruitAndPartnerSubmissions from "./pages/dashboard/RecruitAndPartnerSubmissions";

function App() {
  return (
    <BreadcrumbProvider>
      <Router>
        <Dashboard>
          <Routes>
            <Route path="/login" element={<LoginForm />} />
            <Route path="/" element={<ImageGallery />} />
            <Route path="/research" element={<Research />} />
            <Route path="/events" element={<Events />} />
            <Route path="/clubs" element={<Clubs />} />
            <Route path="/faculty" element={<FacultyGallery />} />
            <Route path="/placements" element={<PlacementGallery />} />
            <Route path="/award" element={<AwardGallery />} />
            <Route path="/recruiters" element={<Recruiters />} />
            <Route path="/edutour" element={<EduTour />} />
            <Route path="/banner" element={<BannerManager />} />
            <Route path="/testimonial" element={<TestimonialGallery />} />
            <Route
              path="/brochure-submissions"
              element={<BrochureSubmissions />}
            />
            <Route path="/contact-submissions" element={<ContactSubmissions />} />
            <Route path="/career-manager" element={<CareerManager />} />
            <Route path="/job-applications" element={<JobApplications />} />
            <Route path="/recruit-and-partner" element={<RecruitAndPartnerSubmissions />} />
          </Routes>
        </Dashboard>
      </Router>
    </BreadcrumbProvider>
  );
}

export default App;
