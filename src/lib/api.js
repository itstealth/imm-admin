// API Configuration
// This file centralizes all API URL management

import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL || "http://localhost/imm-admin-panel/api", // Fallback for local dev
});

// Add a request interceptor to include the token in headers
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;

// Get the API base URL from environment variables
// Fallback to localhost for development if not set
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost/imm-admin-panel/api";

// API endpoints
export const API_ENDPOINTS = {
  // Base URL
  BASE: API_BASE_URL,

  // Gallery/Images
  GALLERY: `${API_BASE_URL}/index.php`,

  // Events
  EVENTS: `${API_BASE_URL}/index2.php?resource=events`,

  // Clubs
  CLUBS: `${API_BASE_URL}/index3.php?resource=clubs`,

  // Banner
  BANNER: `${API_BASE_URL}/indexBanner.php`,

  // Brochure
  BROCHURE: `${API_BASE_URL}/indexBrochure.php`,

  // Career
  CAREER: `${API_BASE_URL}/indexCareer.php`,

  // Contact
  CONTACT: `${API_BASE_URL}/indexContact.php`,

  // EduTour
  EDUTOUR: `${API_BASE_URL}/indexEdutour.php`,

  // Faculty
  FACULTY: `${API_BASE_URL}/indexFaculty.php`,

  // Job Applications
  JOB_APPLICATIONS: `${API_BASE_URL}/indexJobApplication.php`,

  // Placement
  PLACEMENT: `${API_BASE_URL}/indexPlacement.php`,

  // Recruit and Partner
  RECRUIT_AND_PARTNER: `${API_BASE_URL}/indexRecruitAndPartner.php`,

  // Recruiters
  RECRUITERS: `${API_BASE_URL}/indexRecruiter.php`,

  // Testimonials
  TESTIMONIALS: `${API_BASE_URL}/indexTestimonial.php`,

  // BBA Submissions
  BBA: `${API_BASE_URL}/indexBBA.php`,

  // Uploads directory
  UPLOADS: `${API_BASE_URL}/uploads/`,
  
  // BBA specific uploads
  BBA_UPLOADS: `${API_BASE_URL}/uploads/bba/`,
};

// Helper function to get API URL with optional path
export const getApiUrl = (endpoint, path = "") => {
  return `${API_BASE_URL}/${endpoint}${path}`;
};

// Helper function to get upload URL
export const getUploadUrl = (filename) => {
  return `${API_ENDPOINTS.UPLOADS}${filename}`;
};
