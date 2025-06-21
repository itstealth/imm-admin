"use client";

import { useState, useEffect } from "react";
import {
  PlusCircle,
  X,
  Edit,
  Trash2,
  Search,
  Filter,
  Tag,
  ToggleLeft,
  ToggleRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useBreadcrumb } from "@/contexts/BreadcrumbContext";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { API_ENDPOINTS } from "@/lib/api";

const API_URL = API_ENDPOINTS.CAREER;

export default function CareerManager() {
  const { setCurrentBreadcrumb } = useBreadcrumb();
  const { toast } = useToast();
  useEffect(() => {
    setCurrentBreadcrumb("Career Manager");
  }, [setCurrentBreadcrumb]);

  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ title: "", department: "" });
  const [newSkill, setNewSkill] = useState("");
  const [skills, setSkills] = useState([]);
  const [editingJob, setEditingJob] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [jobToDelete, setJobToDelete] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const slugify = (text) => {
    return text
      .toString()
      .toLowerCase()
      .replace(/\s+/g, "-") // Replace spaces with -
      .replace(/[^\w-]+/g, "") // Remove all non-word chars
      .replace(/--+/g, "-") // Replace multiple - with single -
      .replace(/^-+/, "") // Trim - from start of text
      .replace(/-+$/, ""); // Trim - from end of text
  };

  const loadJobs = async () => {
    try {
      const response = await fetch(API_URL);
      const data = await response.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error loading jobs:", error);
      toast({
        title: "Error",
        description: "Failed to load job listings.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    loadJobs();
  }, []);

  const handleAddSkill = (e, skillState, setSkillState) => {
    if (e.key === "Enter" || e.type === "click") {
      e.preventDefault();
      const skill = newSkill.trim();
      if (skill && !skillState.includes(skill)) {
        setSkillState([...skillState, skill]);
        setNewSkill("");
      }
    }
  };

  const handleRemoveSkill = (skillToRemove, skillState, setSkillState) => {
    setSkillState(skillState.filter((skill) => skill !== skillToRemove));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.target);
    const title = formData.get("title");
    const newJob = {
      title: title,
      department: formData.get("department"),
      location: formData.get("location"),
      type: formData.get("type"),
      experience: formData.get("experience"),
      description: formData.get("description"),
      fullDescription: formData.get("fullDescription"),
      skills: skills,
      slug: slugify(title),
      is_active: 1,
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newJob),
      });

      if (!response.ok) throw new Error("Server responded with an error");
      await loadJobs();
      toast({ title: "Success", description: "Job listing created." });
      e.target.reset();
      setSkills([]);
    } catch (error) {
      console.error("Error creating job:", error);
      toast({
        title: "Error",
        description: "Failed to create job listing.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (job) => {
    setEditingJob(job);
    setSkills(job.skills || []);
    setIsEditDialogOpen(true);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingJob) return;
    setIsSubmitting(true);

    const formData = new FormData(e.target);
    const title = formData.get("edit-title");

    const updatedJob = {
      id: editingJob.id,
      title: title,
      department: formData.get("edit-department"),
      location: formData.get("edit-location"),
      type: formData.get("edit-type"),
      experience: formData.get("edit-experience"),
      description: formData.get("edit-description"),
      fullDescription: formData.get("edit-fullDescription"),
      skills: skills,
      slug: slugify(title),
      is_active: editingJob.is_active,
    };

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedJob),
      });

      if (!response.ok) throw new Error("Failed to update");

      await loadJobs();
      toast({ title: "Success", description: "Job listing updated." });
      setIsEditDialogOpen(false);
      setEditingJob(null);
    } catch (error) {
      console.error("Error updating job:", error);
      toast({
        title: "Error",
        description: "Failed to update job listing.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = (id) => {
    setJobToDelete(id);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (jobToDelete === null) return;
    try {
      const response = await fetch(`${API_URL}?id=${jobToDelete}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete");
      await loadJobs();
      toast({ title: "Success", description: "Job listing deleted." });
    } catch (error) {
      console.error("Error deleting job:", error);
      toast({
        title: "Error",
        description: "Failed to delete job listing.",
        variant: "destructive",
      });
    } finally {
      setDeleteConfirmOpen(false);
      setJobToDelete(null);
    }
  };

  const handleToggleActive = async (job) => {
    // Convert is_active to boolean first, then toggle it
    const currentStatus = job.is_active == 1;
    const newStatus = !currentStatus;

    const updatedJob = {
      ...job,
      is_active: newStatus ? 1 : 0,
    };

    try {
      const response = await fetch(API_URL, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedJob),
      });
      if (!response.ok) throw new Error("Failed to toggle status");
      await loadJobs();
      toast({
        title: "Success",
        description: `Job listing ${newStatus ? "activated" : "deactivated"}.`,
      });
    } catch {
      toast({
        title: "Error",
        description: "Failed to change job status.",
        variant: "destructive",
      });
    }
  };

  const filteredJobs = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(filters.title.toLowerCase()) &&
      job.department.toLowerCase().includes(filters.department.toLowerCase())
  );

  return (
    <div className="mx-auto space-y-8">
      <div className="p-6 bg-white border shadow-sm dark:bg-black rounded-xl">
        <h1 className="mb-6 text-2xl font-bold">Job Listings Manager</h1>

        <Tabs defaultValue="manage">
          <TabsList className="mb-6">
            <TabsTrigger value="create">Create Job</TabsTrigger>
            <TabsTrigger value="manage">
              Manage Jobs ({jobs.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input name="title" placeholder="Job Title" required />
                <Input name="department" placeholder="Department" required />
                <Input name="location" placeholder="Location" required />
                <Input
                  name="type"
                  placeholder="Type (e.g., Full-time)"
                  required
                />
                <Input
                  name="experience"
                  placeholder="Experience (e.g., 3+ years)"
                  required
                />
              </div>
              <Textarea
                name="description"
                placeholder="Short Description"
                rows={3}
              />
              <Textarea
                name="fullDescription"
                placeholder="Full Job Description"
                rows={6}
              />
              <div>
                <label className="text-sm font-medium">Skills</label>
                <div className="flex gap-2 mt-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => handleAddSkill(e, skills, setSkills)}
                      placeholder="Add a skill and press Enter"
                      className="pl-10"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={(e) => handleAddSkill(e, skills, setSkills)}
                  >
                    Add
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {skills.map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {skill}
                        <X
                          className="w-3 h-3 cursor-pointer"
                          onClick={() =>
                            handleRemoveSkill(skill, skills, setSkills)
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? (
                  "Creating..."
                ) : (
                  <>
                    <PlusCircle className="w-4 h-4 mr-2" /> Create Job
                  </>
                )}
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="manage">
            <Card className="mb-6">
              <CardContent className="p-4">
                <div className="flex items-center mb-4">
                  <Filter className="w-5 h-5 mr-2" />
                  <h3 className="text-lg font-medium">Filter Jobs</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Search by title"
                    value={filters.title}
                    onChange={(e) =>
                      setFilters({ ...filters, title: e.target.value })
                    }
                  />
                  <Input
                    placeholder="Search by department"
                    value={filters.department}
                    onChange={(e) =>
                      setFilters({ ...filters, department: e.target.value })
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <Card key={job.id}>
                  <CardContent className="p-4 flex justify-between items-center">
                    <div>
                      <h3 className="font-bold">{job.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {job.department} - {job.location}
                      </p>
                      <Badge
                        variant={job.is_active == 1 ? "default" : "outline"}
                      >
                        {job.is_active == 1 ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div className="flex gap-4 justify-center items-center">
                      <Switch
                        checked={job.is_active == 1}
                        onCheckedChange={() => handleToggleActive(job)}
                        aria-label="Toggle job listing active state"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => handleEdit(job)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => confirmDelete(job.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Edit Job</DialogTitle>
            <DialogDescription>
              Make changes to the job listing below.
            </DialogDescription>
          </DialogHeader>
          {editingJob && (
            <form onSubmit={handleUpdate} className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  name="edit-title"
                  defaultValue={editingJob.title}
                  required
                />
                <Input
                  name="edit-department"
                  defaultValue={editingJob.department}
                  required
                />
                <Input
                  name="edit-location"
                  defaultValue={editingJob.location}
                  required
                />
                <Input
                  name="edit-type"
                  defaultValue={editingJob.type}
                  required
                />
                <Input
                  name="edit-experience"
                  defaultValue={editingJob.experience}
                  required
                />
              </div>
              <Textarea
                name="edit-description"
                defaultValue={editingJob.description}
                rows={3}
              />
              <Textarea
                name="edit-fullDescription"
                defaultValue={editingJob.fullDescription}
                rows={6}
              />
              <div>
                <label className="text-sm font-medium">Skills</label>
                <div className="flex gap-2 mt-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => handleAddSkill(e, skills, setSkills)}
                      placeholder="Add a skill and press Enter"
                      className="pl-10"
                    />
                  </div>
                  <Button
                    type="button"
                    onClick={(e) => handleAddSkill(e, skills, setSkills)}
                  >
                    Add
                  </Button>
                </div>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {skills.map((skill, index) => (
                      <Badge
                        key={index}
                        variant="secondary"
                        className="flex items-center gap-1"
                      >
                        {skill}
                        <X
                          className="w-3 h-3 cursor-pointer"
                          onClick={() =>
                            handleRemoveSkill(skill, skills, setSkills)
                          }
                        />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the job listing.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
