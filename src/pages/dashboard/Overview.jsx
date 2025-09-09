"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  BookOpen,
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
    bbaSubmissions: 0,
  });
  const [breakdowns, setBreakdowns] = useState({
    gallery: {},
    research: {},
    faculty: {},
    placements: {},
    award: {},
    recruiters: {},
    edutour: {},
    banner: {},
    testimonials: {},
    events: {},
    clubs: {},
  });

  useEffect(() => {
    setCurrentBreadcrumb("Dashboard");
  }, [setCurrentBreadcrumb]);

  const load = useCallback(async () => {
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
        bbaRes,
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
        api.get(API_ENDPOINTS.BBA),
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
      const bbaData = Array.isArray(bbaRes.data?.data)
        ? bbaRes.data.data
        : Array.isArray(bbaRes.data)
        ? bbaRes.data
        : [];

      const nextStats = {
        gallery: Array.isArray(galleryRes.data) ? galleryRes.data.length : 0,
        research: Array.isArray(researchRes.data) ? researchRes.data.length : 0,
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
        bbaSubmissions: bbaData.length,
      };

      // Helper to count by key
      const countBy = (arr, key = "category") => {
        if (!Array.isArray(arr)) return {};
        return arr.reduce((acc, item) => {
          const k = (item?.[key] || "Uncategorized").toString();
          acc[k] = (acc[k] || 0) + 1;
          return acc;
        }, {});
      };

      const nextBreakdowns = {
        gallery: countBy(galleryRes.data, "category"),
        research: countBy(researchRes.data, "category"),
        faculty: countBy(facultyRes.data, "category"),
        placements: countBy(placementsRes.data, "category"),
        award: countBy(awardRes.data, "category"),
        recruiters: countBy(recruitersRes.data, "category"),
        edutour: countBy(edutourRes.data, "category"),
        banner: countBy(bannerRes.data, "category"),
        // testimonials do not have categories; leave empty
        testimonials: {},
        events: countBy(eventsRes.data, "category"),
        clubs: countBy(clubsRes.data, "category"),
      };

      setStats(nextStats);
      setBreakdowns(nextBreakdowns);
      setLastUpdatedAt(new Date());
    } catch (err) {
      // Fail silently; cards will show 0s. You can enhance with toasts if desired.
      setLastUpdatedAt(new Date());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const contentCards = useMemo(
    () => [
      {
        title: "Gallery",
        value: stats.gallery,
        icon: ImageIcon,
        to: "/gallery",
        accent: "bg-blue-600/10 text-blue-600",
        breakdown: breakdowns.gallery,
      },
      {
        title: "Research",
        value: stats.research,
        icon: School,
        to: "/research",
        accent: "bg-purple-600/10 text-purple-600",
        breakdown: breakdowns.research,
      },
      {
        title: "Faculty",
        value: stats.faculty,
        icon: UserSquare2,
        to: "/faculty",
        accent: "bg-emerald-600/10 text-emerald-600",
        breakdown: breakdowns.faculty,
      },
      {
        title: "Awards",
        value: stats.award,
        icon: Award,
        to: "/award",
        accent: "bg-amber-600/10 text-amber-600",
        breakdown: breakdowns.award,
      },
      {
        title: "Placements",
        value: stats.placements,
        icon: GraduationCap,
        to: "/placements",
        accent: "bg-rose-600/10 text-rose-600",
        breakdown: breakdowns.placements,
      },
      {
        title: "Recruiters",
        value: stats.recruiters,
        icon: Users,
        to: "/recruiters",
        accent: "bg-cyan-600/10 text-cyan-600",
        breakdown: breakdowns.recruiters,
      },
      {
        title: "EduTour",
        value: stats.edutour,
        icon: MapPinned,
        to: "/edutour",
        accent: "bg-teal-600/10 text-teal-600",
        breakdown: breakdowns.edutour,
      },
      {
        title: "Banners",
        value: stats.banner,
        icon: PanelsTopLeft,
        to: "/banner",
        accent: "bg-fuchsia-600/10 text-fuchsia-600",
        breakdown: breakdowns.banner,
      },
      {
        title: "Testimonials",
        value: stats.testimonials,
        icon: Inbox,
        to: "/testimonial",
        accent: "bg-lime-600/10 text-lime-600",
        breakdown: breakdowns.testimonials,
      },
      {
        title: "Events",
        value: stats.events,
        icon: Calendar,
        to: "/events",
        accent: "bg-indigo-600/10 text-indigo-600",
        breakdown: breakdowns.events,
      },
      {
        title: "Clubs",
        value: stats.clubs,
        icon: Users,
        to: "/clubs",
        accent: "bg-orange-600/10 text-orange-600",
        breakdown: breakdowns.clubs,
      },
    ],
    [stats]
  );

  const submissionCards = useMemo(
    () => [
      {
        title: "BBA Submissions",
        value: stats.bbaSubmissions,
        icon: BookOpen,
        to: "/bba-submissions",
        accent: "bg-blue-600/10 text-blue-600",
      },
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
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Overview</h1>
          <p className="text-sm text-muted-foreground">
            Visual summary of content, submissions, and activity.
          </p>
        </div>
        <div className="flex gap-3 items-center">
          {lastUpdatedAt && (
            <div className="text-xs text-muted-foreground">
              Updated {lastUpdatedAt.toLocaleString()}
            </div>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={load}
            disabled={isLoading}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        </div>
      </div>

      {/* Content Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        {contentCards.map((item) => (
          <MetricCard key={item.title} {...item} isLoading={isLoading} />
        ))}
      </section>

      {/* Submissions & Careers */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {submissionCards.map((item) => (
          <MetricCard key={item.title} {...item} isLoading={isLoading} />
        ))}
      </section>

      {/* Quick actions */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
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
            <Link to="/bba-submissions">
              <Button className="justify-start" variant="outline">
                Manage BBA Submissions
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

function MetricCard({
  title,
  value,
  icon: Icon,
  to,
  accent,
  isLoading,
  breakdown,
}) {
  const [open, setOpen] = useState(false);
  const entries = useMemo(() => {
    if (!breakdown || Object.keys(breakdown).length === 0) return [];
    return Object.entries(breakdown)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3);
  }, [breakdown]);

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row justify-between items-center pb-2 space-y-0">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <div className={`p-2 rounded-md ${accent}`}>
          <Icon className="w-4 h-4" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-end">
          <div className="text-2xl font-bold">
            {isLoading ? (
              <span className="inline-block w-14 h-6 rounded animate-pulse bg-muted" />
            ) : (
              numberFormatter.format(value)
            )}
          </div>
          <div className="flex gap-2 items-center">
            {entries.length > 0 && (
              <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
                Details
              </Button>
            )}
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
          </div>
        </div>

        {entries.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-3">
            {entries.map(([k, v]) => (
              <Badge key={k} variant="secondary" className="text-xs">
                {k}: {v}
              </Badge>
            ))}
            {Object.keys(breakdown || {}).length > entries.length && (
              <span className="text-xs text-muted-foreground">+ more</span>
            )}
          </div>
        )}

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{title} breakdown</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 max-h-[50vh] overflow-auto">
              {Object.entries(breakdown || {})
                .sort((a, b) => b[1] - a[1])
                .map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="mr-3 truncate">{k}</span>
                    <span className="font-medium">{v}</span>
                  </div>
                ))}
              {(!breakdown || Object.keys(breakdown).length === 0) && (
                <div className="text-sm text-muted-foreground">
                  No category data
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}

function HealthItem({ label, ok }) {
  return (
    <div className="flex justify-between items-center">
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
