"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, FilterX, Trash2, Eye, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import api, { API_ENDPOINTS } from "@/lib/api";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import * as XLSX from "xlsx";

const API_URL = API_ENDPOINTS.BBA;

const BBASubmissions = () => {
  const { toast } = useToast();
  const { setCurrentBreadcrumb } = useBreadcrumb();
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    startDate: "",
    endDate: "",
  });
  const [rowSelection, setRowSelection] = useState({});
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const fetchSubmissions = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.get(API_URL);
      const data = response.data;
      if (data.success && Array.isArray(data.data)) {
        setSubmissions(data.data);
      } else {
        console.error("API Error:", data.message || "Invalid data format");
        setSubmissions([]);
        if (data.message) {
          toast({
            title: "Info",
            description: data.message,
            variant: "default",
          });
        }
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
      setSubmissions([]);
      toast({
        title: "Error",
        description:
          error.response?.data?.message ||
          "Failed to load BBA submissions. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    setCurrentBreadcrumb("BBA Submissions");
    fetchSubmissions();
  }, [setCurrentBreadcrumb, fetchSubmissions]);

  const handleDeleteSelected = async () => {
    const selectedIds = Object.keys(rowSelection).filter(
      (id) => rowSelection[id]
    );
    if (selectedIds.length === 0) {
      toast({
        title: "No rows selected",
        description: "Please select rows to delete.",
        variant: "destructive",
      });
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedIds.length} selected BBA submission(s)?`
      )
    ) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.delete(API_URL, {
        data: { ids: selectedIds },
      });

      const result = response.data;

      if (result.success) {
        toast({
          title: "Success",
          description:
            result.message ||
            `${selectedIds.length} BBA submission(s) deleted successfully.`,
        });
        setSubmissions((prevSubmissions) =>
          prevSubmissions.filter(
            (sub) => !selectedIds.includes(sub.id.toString())
          )
        );
        setRowSelection({});
      } else {
        toast({
          title: "Error deleting submissions",
          description: result.message || "An error occurred while deleting.",
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error("Error deleting submissions:", err);
      toast({
        title: "Error",
        description:
          err.response?.data?.message ||
          "Failed to connect to the server for deletion. Check console for details.",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const handleFilterChange = (filterName, value) => {
    setFilters((prevFilters) => ({
      ...prevFilters,
      [filterName]: value,
    }));
  };

  const resetFilters = () => {
    setFilters({
      search: "",
      startDate: "",
      endDate: "",
    });
  };

  const filteredSubmissions = useMemo(() => {
    if (!Array.isArray(submissions)) return [];
    return submissions.filter((submission) => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        (submission.fullname &&
          submission.fullname.toLowerCase().includes(searchLower)) ||
        (submission.email &&
          submission.email.toLowerCase().includes(searchLower)) ||
        (submission.contact &&
          submission.contact.toLowerCase().includes(searchLower)) ||
        (submission.address &&
          submission.address.toLowerCase().includes(searchLower));

      let matchesDate = true;
      if (filters.startDate || filters.endDate) {
        if (submission.submission_date) {
          const submissionDate = new Date(submission.submission_date);
          if (
            filters.startDate &&
            submissionDate < new Date(filters.startDate)
          ) {
            matchesDate = false;
          }
          if (filters.endDate) {
            const endDate = new Date(filters.endDate);
            endDate.setHours(23, 59, 59, 999);
            if (submissionDate > endDate) {
              matchesDate = false;
            }
          }
        } else {
          matchesDate = false;
        }
      }

      return matchesSearch && matchesDate;
    });
  }, [submissions, filters]);

  // Only date-based filter (ignores search) for export use case
  const dateFilteredSubmissions = useMemo(() => {
    if (!Array.isArray(submissions)) return [];
    return submissions.filter((submission) => {
      if (!filters.startDate && !filters.endDate) return true;
      if (!submission.submission_date) return false;
      const submissionDate = new Date(submission.submission_date);
      if (filters.startDate && submissionDate < new Date(filters.startDate)) {
        return false;
      }
      if (filters.endDate) {
        const endDate = new Date(filters.endDate);
        endDate.setHours(23, 59, 59, 999);
        if (submissionDate > endDate) return false;
      }
      return true;
    });
  }, [submissions, filters.startDate, filters.endDate]);

  const formatDate = (dateLike) => {
    if (!dateLike) return "";
    const d = new Date(dateLike);
    if (Number.isNaN(d.getTime())) return String(dateLike);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${dd}`;
  };

  const handleDownloadSheet = () => {
    // Prepare rows for Excel
    const rows = dateFilteredSubmissions.map((s) => ({
      ID: s.id ?? "",
      "Full Name": s.fullname ?? "",
      Contact: s.contact ?? "",
      Email: s.email ?? "",
      Address: s.address ?? "",
      Course: s.course ?? "",
      "12th Completed": s.completed12th === "yes" ? "Yes" : "No",
      "Marksheet Uploaded": s.file_path ? "Yes" : "No",
      Date: s.submission_date ? formatDate(s.submission_date) : "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows, {
      header: ["ID", "Full Name", "Contact", "Email", "Address", "Course", "12th Completed", "Marksheet Uploaded", "Date"],
      skipHeader: false,
    });
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "BBA Submissions");

    const wbout = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    const rangeLabel = `${filters.startDate || "all"}_to_${
      filters.endDate || "all"
    }`;
    a.href = url;
    a.download = `bba_submissions_${rangeLabel}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };


  return (
    <div className="p-4">
      <Card className="rounded-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            BBA Application Submissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 items-end mb-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            <div className="space-y-1 sm:col-span-2 md:col-span-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Input
                  id="search"
                  placeholder="Search name, email, contact, address..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="pl-8"
                />
                <Search className="absolute left-2 top-1/2 w-4 h-4 text-gray-500 -translate-y-1/2" />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                value={filters.startDate}
                onChange={(e) =>
                  handleFilterChange("startDate", e.target.value)
                }
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="endDate">End Date</Label>
              <Input
                id="endDate"
                type="date"
                value={filters.endDate}
                onChange={(e) => handleFilterChange("endDate", e.target.value)}
              />
            </div>
            <Button onClick={resetFilters} variant="outline" className="h-10">
              <FilterX className="mr-2 w-4 h-4" /> Reset
            </Button>
            <Button
              onClick={handleDownloadSheet}
              variant="secondary"
              className="h-10"
            >
              <Download className="mr-2 w-4 h-4" /> Download Sheet
            </Button>
            {Object.keys(rowSelection).filter((key) => rowSelection[key])
              .length > 0 && (
              <Button
                onClick={handleDeleteSelected}
                variant="destructive"
                className="h-10"
              >
                <Trash2 className="mr-2 w-4 h-4" />
                Delete Selected (
                {
                  Object.keys(rowSelection).filter((key) => rowSelection[key])
                    .length
                }
                )
              </Button>
            )}
          </div>

          <div className="mb-4 text-sm text-muted-foreground">
            Showing {filteredSubmissions.length} of {submissions.length}{" "}
            submissions
          </div>

          {isLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="text-center">
                <div className="mx-auto mb-2 w-8 h-8 rounded-full border-b-2 animate-spin border-primary"></div>
                <p>Loading BBA submissions...</p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={
                          filteredSubmissions.length > 0 &&
                          filteredSubmissions.every(
                            (sub) => rowSelection[sub.id]
                          )
                        }
                        onCheckedChange={(value) => {
                          const newRowSelection = { ...rowSelection };
                          filteredSubmissions.forEach((sub) => {
                            newRowSelection[sub.id] = value;
                          });
                          setRowSelection(newRowSelection);
                        }}
                        aria-label="Select all current page rows"
                      />
                    </TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Contact</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Address</TableHead>
                    <TableHead>Course</TableHead>
                    <TableHead>12th Completed</TableHead>
                    <TableHead>Marksheet</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead className="w-[110px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubmissions.length > 0 ? (
                    filteredSubmissions.map((submission) => (
                      <TableRow
                        key={submission.id}
                        data-state={
                          rowSelection[submission.id] ? "selected" : ""
                        }
                      >
                        <TableCell>
                          <Checkbox
                            checked={rowSelection[submission.id] || false}
                            onCheckedChange={(value) => {
                              setRowSelection((prev) => ({
                                ...prev,
                                [submission.id]: value,
                              }));
                            }}
                            aria-label={`Select row ${submission.id}`}
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          {submission.fullname}
                        </TableCell>
                        <TableCell>{submission.contact}</TableCell>
                        <TableCell>{submission.email}</TableCell>
                        <TableCell className="max-w-xs truncate">
                          {submission.address}
                        </TableCell>
                        <TableCell>{submission.course}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            submission.completed12th === 'yes' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {submission.completed12th === 'yes' ? 'Yes' : 'No'}
                          </span>
                        </TableCell>
                        <TableCell>
                          {submission.file_path ? (
                            <a
                              href={`${API_ENDPOINTS.BASE}/${submission.file_path}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Button variant="outline" size="sm">
                                <Download className="mr-1 w-3 h-3" /> PDF
                              </Button>
                            </a>
                          ) : (
                            <span className="text-sm text-gray-500">No file</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {submission.submission_date
                            ? new Date(
                                submission.submission_date
                              ).toLocaleDateString()
                            : "N/A"}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelectedSubmission(submission);
                              setIsDialogOpen(true);
                            }}
                          >
                            <Eye className="mr-1 w-3 h-3" /> View
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={10}
                        className="py-8 text-center text-muted-foreground"
                      >
                        No BBA submissions found matching your criteria.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>BBA Application Details</DialogTitle>
            <DialogDescription>
              Full details of the selected BBA application.
            </DialogDescription>
          </DialogHeader>

          {selectedSubmission ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <div className="text-xs text-muted-foreground">Full Name</div>
                <div className="font-medium">
                  {selectedSubmission.fullname || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Contact</div>
                <div className="font-medium">
                  {selectedSubmission.contact || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Email</div>
                <div className="font-medium">
                  {selectedSubmission.email || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Course</div>
                <div className="font-medium">
                  {selectedSubmission.course || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Address</div>
                <div className="font-medium">
                  {selectedSubmission.address || "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">12th Completed</div>
                <div className="font-medium">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    selectedSubmission.completed12th === 'yes' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {selectedSubmission.completed12th === 'yes' ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Submission Date</div>
                <div className="font-medium">
                  {selectedSubmission.submission_date
                    ? new Date(
                        selectedSubmission.submission_date
                      ).toLocaleString()
                    : "-"}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Marksheet Uploaded</div>
                <div className="font-medium">
                  {selectedSubmission.file_path ? (
                    <a
                      href={`${API_ENDPOINTS.BASE}/${selectedSubmission.file_path}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button variant="outline" size="sm">
                        <Download className="mr-2 w-4 h-4" /> Download PDF
                      </Button>
                    </a>
                  ) : (
                    "No file uploaded"
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-muted-foreground">No submission selected.</div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default BBASubmissions;
