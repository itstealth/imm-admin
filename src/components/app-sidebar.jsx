import * as React from "react";
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
  Image,
  Users,
  Calendar,
  UserSquare2,
  GraduationCap,
  School,
  Award,
  UserRound,
  Mail,
  Handshake,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import { Sidebar } from "@/components/ui/sidebar";

// Define role-based access for menu items
const navMainRoles = {
  admin: [
    "Gallery",
    "Research",
    "Faculty",
    "Events",
    "Clubs",
    "Placements",
    "Award",
    "Recruiters",
    "EduTour",
    "Banner Images",
    "Testimonials",
    "Brochure Submissions",
    "Contact Submissions",
    "Career Manager",
    "Job Applications",
    "Recruit and Partner",
    "User Management",
  ],
  editor: [
    "Gallery",
    "Research",
    "Faculty",
    "Events",
    "Clubs",
    "Placements",
    "Award",
    "Recruiters",
    "EduTour",
    "Banner Images",
    "Testimonials",
  ],
  viewer: [
    "Brochure Submissions",
    "Contact Submissions",
    "Career Manager",
    "Job Applications",
    "Recruit and Partner",
  ],
};

const allNavMain = [
  // All your nav items here...
  {
    title: "Gallery",
    url: "/",
    icon: Image,
  },
  {
    title: "Research",
    url: "/research",
    icon: School,
  },
  {
    title: "Faculty",
    url: "/faculty",
    icon: UserSquare2,
  },
  {
    title: "Events",
    url: "/events",
    icon: Calendar,
  },
  {
    title: "Clubs",
    url: "/clubs",
    icon: Users,
  },
  {
    title: "Placements",
    url: "/placements",
    icon: GraduationCap,
  },
  {
    title: "Award",
    url: "/award",
    icon: Award,
  },
  {
    title: "Recruiters",
    url: "/recruiters",
    icon: Users,
  },
  {
    title: "EduTour",
    url: "/edutour",
    icon: GraduationCap,
  },
  {
    title: "Banner Images",
    url: "/banner",
    icon: Image,
  },
  {
    title: "Testimonials",
    url: "/testimonial",
    icon: UserRound,
  },
  {
    title: "Brochure Submissions",
    url: "/brochure-submissions",
    icon: Users,
  },
  {
    title: "Contact Submissions",
    url: "/contact-submissions",
    icon: Mail,
  },
  {
    title: "Career Manager",
    url: "/career-manager",
    icon: Users,
  },
  {
    title: "Job Applications",
    url: "/job-applications",
    icon: Users,
  },
  {
    title: "Recruit and Partner",
    url: "/recruit-and-partner",
    icon: Handshake,
  },
  {
    title: "User Management",
    url: "/users",
    icon: Users,
  },
];

const data = {
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
    },
  ],
};

export default function AppSidebar() {
  const { role, user } = useAuth();

  const teamForSwitcher = user
    ? { name: user.username, label: user.username, logo: UserRound }
    : { name: "Guest", label: "Guest", logo: UserRound };

  // Filter nav items based on user role
  const getVisibleNavItems = (userRole) => {
    const allowedTitles = navMainRoles[userRole] || [];
    return allNavMain.filter((item) => allowedTitles.includes(item.title));
  };

  const navMain = getVisibleNavItems(role);

  return (
    <Sidebar className="h-full w-full">
      <div className="flex h-full min-h-0 flex-col gap-y-4">
        <TeamSwitcher
          isCollapsed={false}
          teams={[teamForSwitcher]}
          activeTeam={teamForSwitcher}
        />
        <NavMain isCollapsed={false} items={navMain} />
        {role === "admin" && (
          <NavProjects isCollapsed={false} links={data.projects} />
        )}
        <div className="mt-auto">
          <NavUser />
        </div>
      </div>
    </Sidebar>
  );
}
