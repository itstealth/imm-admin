"use client";

import { useState, useEffect, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, Trash2, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import api, { API_ENDPOINTS } from "@/lib/api";
import { format } from "date-fns";

const API_URL = API_ENDPOINTS.JOB_APPLICATIONS;
const BASE_URL = API_ENDPOINTS.UPLOADS;

const JobApplications = () => {
  const { toast } = useToast();
  const { setCurrentBreadcrumb } = useBreadcrumb();
  const [applications, setApplications] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    setCurrentBreadcrumb("Job Applications");
    fetchApplications();
  }, [setCurrentBreadcrumb]);

  const fetchApplications = async () => {
    setIsLoading(true);
    try {
      const response = await api.get(API_URL);
      setApplications(response.data);
    } catch (error) {
      console.error("Error fetching job applications:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          "Failed to load job applications. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this application?")) {
      return;
    }

    try {
      await api.delete(`${API_URL}?id=${id}`);
      setApplications(applications.filter((app) => app.id !== id));
      toast({
        title: "Success",
        description: "Application deleted successfully.",
      });
    } catch (error) {
      console.error("Error deleting application:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          "Failed to delete application. Please try again.",
        variant: "destructive",
      });
    }
  };

  const filteredApplications = useMemo(() => {
    return applications.filter((app) => {
      const searchLower = searchQuery.toLowerCase();
      return (
        app.name.toLowerCase().includes(searchLower) ||
        app.email.toLowerCase().includes(searchLower) ||
        app.job_title.toLowerCase().includes(searchLower)
      );
    });
  }, [applications, searchQuery]);

  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>Job Applications</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, or job title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8"
              />
            </div>
            <div className="text-sm text-muted-foreground">
              Showing {filteredApplications.length} of {applications.length}{" "}
              applications
            </div>
          </div>

          {isLoading ? (
            <p>Loading...</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Applicant</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Applying for</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Message</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredApplications.length > 0 ? (
                    filteredApplications.map((app) => (
                      <TableRow key={app.id}>
                        <TableCell>
                          <div className="font-medium">{app.name}</div>
                        </TableCell>
                        <TableCell>
                          <div>{app.email}</div>
                          <div>{app.phone}</div>
                        </TableCell>
                        <TableCell>{app.job_title}</TableCell>
                        <TableCell>
                          {format(new Date(app.submission_date), "MMM d, yyyy")}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {app.message}
                        </TableCell>
                        <TableCell className="flex gap-2">
                          <a
                            href={`${BASE_URL}${app.resume_path}`}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            <Button variant="outline" size="icon">
                              <Download className="h-4 w-4" />
                            </Button>
                          </a>
                          <Button
                            variant="destructive"
                            size="icon"
                            onClick={() => handleDelete(app.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-5">
                        No applications found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default JobApplications;
