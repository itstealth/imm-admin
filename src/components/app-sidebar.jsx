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
  Home,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";
import { NavMain } from "@/components/nav-main";
import { NavProjects } from "@/components/nav-projects";
import { NavUser } from "@/components/nav-user";
import { TeamSwitcher } from "@/components/team-switcher";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar";

// Define role-based access for menu items
const navMainRoles = {
  admin: [
    "Dashboard",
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
    "BBA Submissions",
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
    "BBA Submissions",
    "Career Manager",
    "Job Applications",
    "Recruit and Partner",
  ],
};

const allNavMain = [
  // All your nav items here...
  {
    title: "Dashboard",
    url: "/",
    icon: Home,
  },
  {
    title: "Gallery",
    url: "/gallery",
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
    title: "BBA Submissions",
    url: "/bba-submissions",
    icon: GraduationCap,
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
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg",
  },
  teams: [
    {
      name: "IMM India",
      logo: GalleryVerticalEnd,
      plan: "Enterprise",
    },
  ],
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

export function AppSidebar({ ...props }) {
  const { role } = useAuth();

  // Filter nav items based on user role
  const getVisibleNavItems = (userRole) => {
    const allowedTitles = navMainRoles[userRole] || [];
    return allNavMain.filter((item) => allowedTitles.includes(item.title));
  };

  const navMain = getVisibleNavItems(role);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
