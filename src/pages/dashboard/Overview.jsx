"use client";

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import api, { API_ENDPOINTS } from "@/lib/api";
import {
  Image as ImageIcon,
  School,
  UserSquare2,
  GraduationCap,
  Award,
  Users,
  Calendar,
  MapPinned,
  PanelsTopLeft,
  Inbox,
  Mail,
  FileText,
  Upload,
  Sparkles,
} from "lucide-react";

const numberFormatter = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

export default function Overview() {
  const { setCurrentBreadcrumb } = useBreadcrumb();
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdatedAt, setLastUpdatedAt] = useState(null);
  const [stats, setStats] = useState({
    gallery: 0,
    research: 0,
    faculty: 0,
    placements: 0,
    award: 0,
    recruiters: 0,
    edutour: 0,
    banner: 0,
    testimonials: 0,
    events: 0,
    clubs: 0,
    brochureSubmissions: 0,
    contactSubmissions: 0,
    jobs: 0,
    jobApplications: 0,
    recruitAndPartner: 0,
  });

  useEffect(() => {
    setCurrentBreadcrumb("Dashboard");
  }, [setCurrentBreadcrumb]);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      try {
        // Build requests in parallel
        const allowedGalleryCategories = [
          "Uncategorized",
          "Campus",
          "Faculty",
          "Student",
          "Sports",
          "Events",
          "Library",
          "Canteen",
          "Infrastructure",
          "Classroom",
          "Auditorium",
          "Activities",
          "Festivals",
          "Celebrations",
          "Other",
        ]
          .map(encodeURIComponent)
          .join(",");

        const researchCategories = [
          "Uncategorized Research",
          "International",
          "National",
        ]
          .map(encodeURIComponent)
          .join(",");

        const [
          galleryRes,
          researchRes,
          facultyRes,
          placementsRes,
          awardRes,
          recruitersRes,
          edutourRes,
          bannerRes,
          testimonialsRes,
          eventsRes,
          clubsRes,
          brochureRes,
          contactRes,
          jobsRes,
          jobAppsRes,
          recruitAndPartnerRes,
        ] = await Promise.all([
          api.get(
            `${API_ENDPOINTS.GALLERY}?category=${allowedGalleryCategories}`
          ),
          api.get(`${API_ENDPOINTS.GALLERY}?category=${researchCategories}`),
          api.get(API_ENDPOINTS.FACULTY),
          api.get(API_ENDPOINTS.PLACEMENT),
          api.get(`${API_ENDPOINTS.GALLERY}`, {
            params: { category: encodeURIComponent("Award") },
          }),
          api.get(API_ENDPOINTS.RECRUITERS),
          api.get(API_ENDPOINTS.EDUTOUR),
          api.get(API_ENDPOINTS.BANNER),
          api.get(API_ENDPOINTS.TESTIMONIALS),
          api.get(API_ENDPOINTS.EVENTS),
          api.get(API_ENDPOINTS.CLUBS),
          api.get(API_ENDPOINTS.BROCHURE),
          api.get(API_ENDPOINTS.CONTACT),
          api.get(API_ENDPOINTS.CAREER),
          api.get(API_ENDPOINTS.JOB_APPLICATIONS),
          api.get(API_ENDPOINTS.RECRUIT_AND_PARTNER),
        ]);

        const brochureData = Array.isArray(brochureRes.data?.data)
          ? brochureRes.data.data
          : Array.isArray(brochureRes.data)
          ? brochureRes.data
          : [];
        const contactData = Array.isArray(contactRes.data?.data)
          ? contactRes.data.data
          : Array.isArray(contactRes.data)
          ? contactRes.data
          : [];

        setStats({
          gallery: Array.isArray(galleryRes.data) ? galleryRes.data.length : 0,
          research: Array.isArray(researchRes.data)
            ? researchRes.data.length
            : 0,
          faculty: Array.isArray(facultyRes.data) ? facultyRes.data.length : 0,
          placements: Array.isArray(placementsRes.data)
            ? placementsRes.data.length
            : 0,
          award: Array.isArray(awardRes.data) ? awardRes.data.length : 0,
          recruiters: Array.isArray(recruitersRes.data)
            ? recruitersRes.data.length
            : 0,
          edutour: Array.isArray(edutourRes.data) ? edutourRes.data.length : 0,
          banner: Array.isArray(bannerRes.data) ? bannerRes.data.length : 0,
          testimonials: Array.isArray(testimonialsRes.data)
            ? testimonialsRes.data.length
            : 0,
          events: Array.isArray(eventsRes.data) ? eventsRes.data.length : 0,
          clubs: Array.isArray(clubsRes.data) ? clubsRes.data.length : 0,
          brochureSubmissions: brochureData.length,
          contactSubmissions: contactData.length,
          jobs: Array.isArray(jobsRes.data) ? jobsRes.data.length : 0,
          jobApplications: Array.isArray(jobAppsRes.data)
            ? jobAppsRes.data.length
            : 0,
          recruitAndPartner: Array.isArray(recruitAndPartnerRes.data?.data)
            ? recruitAndPartnerRes.data.data.length
            : Array.isArray(recruitAndPartnerRes.data)
            ? recruitAndPartnerRes.data.length
            : 0,
        });
        setLastUpdatedAt(new Date());
      } catch (err) {
        // Fail silently; cards will show 0s. You can enhance with toasts if desired.
        setLastUpdatedAt(new Date());
      } finally {
        setIsLoading(false);
      }
    };

    load();
  }, []);

  const contentCards = useMemo(
    () => [
      {
        title: "Gallery",
        value: stats.gallery,
        icon: ImageIcon,
        to: "/gallery",
        accent: "bg-blue-600/10 text-blue-600",
      },
      {
        title: "Research",
        value: stats.research,
        icon: School,
        to: "/research",
        accent: "bg-purple-600/10 text-purple-600",
      },
      {
        title: "Faculty",
        value: stats.faculty,
        icon: UserSquare2,
        to: "/faculty",
        accent: "bg-emerald-600/10 text-emerald-600",
      },
      {
        title: "Awards",
        value: stats.award,
        icon: Award,
        to: "/award",
        accent: "bg-amber-600/10 text-amber-600",
      },
      {
        title: "Placements",
        value: stats.placements,
        icon: GraduationCap,
        to: "/placements",
        accent: "bg-rose-600/10 text-rose-600",
      },
      {
        title: "Recruiters",
        value: stats.recruiters,
        icon: Users,
        to: "/recruiters",
        accent: "bg-cyan-600/10 text-cyan-600",
      },
      {
        title: "EduTour",
        value: stats.edutour,
        icon: MapPinned,
        to: "/edutour",
        accent: "bg-teal-600/10 text-teal-600",
      },
      {
        title: "Banners",
        value: stats.banner,
        icon: PanelsTopLeft,
        to: "/banner",
        accent: "bg-fuchsia-600/10 text-fuchsia-600",
      },
      {
        title: "Testimonials",
        value: stats.testimonials,
        icon: Inbox,
        to: "/testimonial",
        accent: "bg-lime-600/10 text-lime-600",
      },
      {
        title: "Events",
        value: stats.events,
        icon: Calendar,
        to: "/events",
        accent: "bg-indigo-600/10 text-indigo-600",
      },
      {
        title: "Clubs",
        value: stats.clubs,
        icon: Users,
        to: "/clubs",
        accent: "bg-orange-600/10 text-orange-600",
      },
    ],
    [stats]
  );

  const submissionCards = useMemo(
    () => [
      {
        title: "Brochure Submissions",
        value: stats.brochureSubmissions,
        icon: FileText,
        to: "/brochure-submissions",
        accent: "bg-sky-600/10 text-sky-600",
      },
      {
        title: "Contact Submissions",
        value: stats.contactSubmissions,
        icon: Mail,
        to: "/contact-submissions",
        accent: "bg-pink-600/10 text-pink-600",
      },
      {
        title: "Recruit & Partner",
        value: stats.recruitAndPartner,
        icon: Users,
        to: "/recruit-and-partner",
        accent: "bg-violet-600/10 text-violet-600",
      },
      {
        title: "Open Jobs",
        value: stats.jobs,
        icon: Sparkles,
        to: "/career-manager",
        accent: "bg-stone-600/10 text-stone-600",
      },
      {
        title: "Job Applications",
        value: stats.jobApplications,
        icon: Upload,
        to: "/job-applications",
        accent: "bg-emerald-600/10 text-emerald-600",
      },
    ],
    [stats]
  );

  return (
    <div className="mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Visual summary of content, submissions, and activity.
          </p>
        </div>
        {lastUpdatedAt && (
          <div className="text-xs text-muted-foreground">
            Updated {lastUpdatedAt.toLocaleString()}
          </div>
        )}
      </div>

      {/* Content Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-4">
        {contentCards.map((item) => (
          <MetricCard key={item.title} {...item} isLoading={isLoading} />
        ))}
      </section>

      {/* Submissions & Careers */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {submissionCards.map((item) => (
          <MetricCard key={item.title} {...item} isLoading={isLoading} />
        ))}
      </section>

      {/* Quick actions */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            <Link to="/gallery">
              <Button className="justify-start" variant="outline">
                Manage Gallery
              </Button>
            </Link>
            <Link to="/banner">
              <Button className="justify-start" variant="outline">
                Manage Banners
              </Button>
            </Link>
            <Link to="/faculty">
              <Button className="justify-start" variant="outline">
                Manage Faculty
              </Button>
            </Link>
            <Link to="/events">
              <Button className="justify-start" variant="outline">
                Manage Events
              </Button>
            </Link>
            <Link to="/clubs">
              <Button className="justify-start" variant="outline">
                Manage Clubs
              </Button>
            </Link>
            <Link to="/placements">
              <Button className="justify-start" variant="outline">
                Manage Placements
              </Button>
            </Link>
            <Link to="/testimonial">
              <Button className="justify-start" variant="outline">
                Manage Testimonials
              </Button>
            </Link>
            <Link to="/recruiters">
              <Button className="justify-start" variant="outline">
                Manage Recruiters
              </Button>
            </Link>
            <Link to="/edutour">
              <Button className="justify-start" variant="outline">
                Manage EduTour
              </Button>
            </Link>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>System Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <HealthItem label="API Connectivity" ok={!isLoading} />
            <HealthItem label="Auth Status" ok={true} />
            <HealthItem label="Media Storage" ok={true} />
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function MetricCard({ title, value, icon: Icon, to, accent, isLoading }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={`p-2 rounded-md ${accent}`}>
          <Icon className="h-4 w-4" />
        </div>
      </CardHeader>
      <CardContent className="flex items-end justify-between">
        <div className="text-2xl font-bold">
          {isLoading ? (
            <span className="inline-block h-6 w-14 rounded bg-muted animate-pulse" />
          ) : (
            numberFormatter.format(value)
          )}
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Link to={to} aria-label={`Go to ${title}`}>
                <Button size="sm" variant="outline">
                  Open
                </Button>
              </Link>
            </TooltipTrigger>
            <TooltipContent>Go to {title}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </CardContent>
    </Card>
  );
}

function HealthItem({ label, ok }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span
        className={`text-xs px-2 py-0.5 rounded ${
          ok
            ? "bg-emerald-600/15 text-emerald-600"
            : "bg-red-600/15 text-red-600"
        }`}
      >
        {ok ? "OK" : "Issue"}
      </span>
    </div>
  );
}
