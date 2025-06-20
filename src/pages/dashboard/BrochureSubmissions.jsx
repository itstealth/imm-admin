"use client";

import { useState, useEffect, useMemo } from "react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Search, FilterX, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";

const API_URL = "https://www.stealthlearn.in/imm-admin/api/indexBrochure.php";

const BrochureSubmissions = () => {
  const { toast } = useToast();
  const { setCurrentBreadcrumb } = useBreadcrumb();
  const [submissions, setSubmissions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    state: "",
    startDate: "",
    endDate: "",
  });
  const [states, setStates] = useState([]);
  const [rowSelection, setRowSelection] = useState({});

  useEffect(() => {
    setCurrentBreadcrumb("Brochure Submissions");
    fetchSubmissions();
  }, [setCurrentBreadcrumb]);

  useEffect(() => {
    // Extract unique states for filter dropdown
    if (submissions.length > 0) {
      const uniqueStateValues = [
        ...new Set(
          submissions
            .map((sub) => sub.state)
            .filter(
              (stateValue) =>
                typeof stateValue === "string" && stateValue.trim() !== ""
            )
        ),
      ];
      // Transform to array of objects for the Select component
      const stateOptions = uniqueStateValues
        .map((stateValue) => ({
          value: stateValue,
          label: stateValue,
        }))
        .sort((a, b) => a.label.localeCompare(b.label)); // Sort by label
      setStates(stateOptions);
    } else {
      setStates([]); // Ensure states is empty if no submissions or submissions is not an array
    }
  }, [submissions]);

  const fetchSubmissions = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
      const data = await response.json();
      if (data.success && Array.isArray(data.data)) {
        setSubmissions(data.data);
      } else {
        console.error("API Error:", data.message || "Invalid data format");
        setSubmissions([]);
        toast({
          title: "Error",
          description:
            data.message || "Failed to load submissions. Invalid data format.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching submissions:", error);
      setSubmissions([]); // Ensure submissions is an array on error
      toast({
        title: "Error",
        description: "Failed to load submissions. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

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

    // Confirmation dialog
    if (
      !window.confirm(
        `Are you sure you want to delete ${selectedIds.length} selected submission(s)?`
      )
    ) {
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(API_URL, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: selectedIds }),
      });

      const result = await response.json();

      if (response.ok && result.success) {
        toast({
          title: "Success",
          description:
            result.message ||
            `${selectedIds.length} submission(s) deleted successfully.`,
        });
        setSubmissions((prevSubmissions) =>
          prevSubmissions.filter(
            (sub) => !selectedIds.includes(sub.id.toString())
          )
        );
        setRowSelection({}); // Clear selection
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
      state: "",
      startDate: "",
      endDate: "",
    });
  };

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((submission) => {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch =
        (submission.name &&
          submission.name.toLowerCase().includes(searchLower)) ||
        (submission.email &&
          submission.email.toLowerCase().includes(searchLower)) ||
        (submission.mobile &&
          submission.mobile.toLowerCase().includes(searchLower));

      const matchesState = filters.state
        ? submission.state === filters.state
        : true;

      let matchesDate = true;
      if (filters.startDate || filters.endDate) {
        // Ensure submission_date is valid before creating a Date object
        if (submission.submission_date) {
          const submissionDate = new Date(submission.submission_date);
          if (
            filters.startDate &&
            submissionDate < new Date(filters.startDate)
          ) {
            matchesDate = false;
          }
          // Adjust end date to include the whole day
          if (filters.endDate) {
            const endDate = new Date(filters.endDate);
            endDate.setHours(23, 59, 59, 999); // Set to end of the day
            if (submissionDate > endDate) {
              matchesDate = false;
            }
          }
        } else {
          // If submission_date is missing or null, it shouldn't match date filters
          if (filters.startDate || filters.endDate) {
            matchesDate = false;
          }
        }
      }

      return matchesSearch && matchesState && matchesDate;
    });
  }, [submissions, filters]);

  return (
    <div className="p">
      <Card className=" rounded-md">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Brochure Submissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 items-end">
            <div className="space-y-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Input
                  id="search"
                  placeholder="Search name, email, mobile..."
                  value={filters.search}
                  onChange={(e) => handleFilterChange("search", e.target.value)}
                  className="pl-8"
                />
                <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="state">State</Label>
              <Select
                value={filters.state}
                onValueChange={(value) =>
                  handleFilterChange("state", value === "all" ? "" : value)
                }
              >
                <SelectTrigger id="state">
                  <SelectValue placeholder="All States" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All States</SelectItem>
                  {states.map((stateOption) => (
                    <SelectItem
                      key={stateOption.value}
                      value={stateOption.value}
                    >
                      {stateOption.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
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
              <FilterX className="mr-2 h-4 w-4" /> Reset
            </Button>
            {Object.keys(rowSelection).filter((key) => rowSelection[key])
              .length > 0 && (
              <Button
                onClick={handleDeleteSelected}
                variant="destructive"
                className="h-10 lg:col-start-auto"
              >
                <Trash2 className="mr-2 h-4 w-4" />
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
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-2"></div>
                <p>Loading submissions...</p>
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
                    {/* <TableHead>ID</TableHead> */}
                    <TableHead>Name</TableHead>
                    <TableHead>Mobile</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Submission Date</TableHead>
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
                        {/* <TableCell className="font-medium">
                          {submission.id}
                        </TableCell> */}
                        <TableCell>{submission.name}</TableCell>
                        <TableCell>{submission.mobile}</TableCell>
                        <TableCell>{submission.email}</TableCell>
                        <TableCell>{submission.state}</TableCell>
                        <TableCell>
                          {submission.submission_date
                            ? new Date(
                                submission.submission_date
                              ).toLocaleDateString()
                            : "N/A"}
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={7}
                        className="text-center py-8 text-muted-foreground"
                      >
                        No submissions found matching your criteria.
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

export default BrochureSubmissions;
