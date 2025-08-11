import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { FileTextIcon, PlusIcon, SaveIcon, TemplateIcon, AlertTriangleIcon, ClipboardListIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface VisitNote {
  id: string;
  visitId: string;
  noteType: string;
  content: string;
  clientCondition: string;
  tasksCompleted: string[];
  medicationsAdministered: string[];
  vitalSigns: Record<string, any>;
  incidentReports: string[];
  nextVisitRecommendations: string;
  caregiverSignature: string;
  clientSignature?: string;
  createdAt: string;
}

interface DocumentationTemplate {
  id: string;
  name: string;
  description: string;
  templateType: string;
  fields: any[];
  isActive: boolean;
  usageCount: number;
}

export function VisitDocumentation() {
  const [selectedVisit, setSelectedVisit] = useState<string>("");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("");
  const [isCreatingNote, setIsCreatingNote] = useState(false);
  const [newNote, setNewNote] = useState({
    visitId: "",
    noteType: "standard",
    content: "",
    clientCondition: "",
    tasksCompleted: [],
    medicationsAdministered: [],
    vitalSigns: {},
    incidentReports: [],
    nextVisitRecommendations: "",
    caregiverSignature: "",
    clientSignature: "",
  });
  const [newTask, setNewTask] = useState("");
  const [newMedication, setNewMedication] = useState("");
  const [newIncident, setNewIncident] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch recent visits
  const { data: recentVisits = [] } = useQuery({
    queryKey: ["/api/visits", { recent: true }],
  });

  // Fetch visit notes
  const { data: visitNotes = [] } = useQuery({
    queryKey: ["/api/visit-notes", selectedVisit],
    enabled: !!selectedVisit,
  });

  // Fetch documentation templates
  const { data: templates = [] } = useQuery({
    queryKey: ["/api/visit-documentation-templates"],
  });

  // Create visit note mutation
  const createNoteMutation = useMutation({
    mutationFn: async (noteData: any) => {
      return await apiRequest("/api/visit-notes", "POST", noteData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visit-notes"] });
      toast({
        title: "Note Saved",
        description: "Visit documentation has been saved successfully.",
      });
      setIsCreatingNote(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save visit note",
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setNewNote({
      visitId: "",
      noteType: "standard",
      content: "",
      clientCondition: "",
      tasksCompleted: [],
      medicationsAdministered: [],
      vitalSigns: {},
      incidentReports: [],
      nextVisitRecommendations: "",
      caregiverSignature: "",
      clientSignature: "",
    });
    setNewTask("");
    setNewMedication("");
    setNewIncident("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createNoteMutation.mutate({
      ...newNote,
      visitId: selectedVisit,
    });
  };

  const addTask = () => {
    if (newTask.trim()) {
      setNewNote({
        ...newNote,
        tasksCompleted: [...newNote.tasksCompleted, newTask.trim()],
      });
      setNewTask("");
    }
  };

  const removeTask = (index: number) => {
    setNewNote({
      ...newNote,
      tasksCompleted: newNote.tasksCompleted.filter((_, i) => i !== index),
    });
  };

  const addMedication = () => {
    if (newMedication.trim()) {
      setNewNote({
        ...newNote,
        medicationsAdministered: [...newNote.medicationsAdministered, newMedication.trim()],
      });
      setNewMedication("");
    }
  };

  const removeMedication = (index: number) => {
    setNewNote({
      ...newNote,
      medicationsAdministered: newNote.medicationsAdministered.filter((_, i) => i !== index),
    });
  };

  const addIncident = () => {
    if (newIncident.trim()) {
      setNewNote({
        ...newNote,
        incidentReports: [...newNote.incidentReports, newIncident.trim()],
      });
      setNewIncident("");
    }
  };

  const removeIncident = (index: number) => {
    setNewNote({
      ...newNote,
      incidentReports: newNote.incidentReports.filter((_, i) => i !== index),
    });
  };

  const loadTemplate = (templateId: string) => {
    const template = templates.find((t: DocumentationTemplate) => t.id === templateId);
    if (template) {
      // Load template fields into form
      setNewNote({
        ...newNote,
        noteType: template.templateType,
      });
      toast({
        title: "Template Loaded",
        description: `${template.name} template has been loaded.`,
      });
    }
  };

  const getNoteTypeColor = (type: string) => {
    switch (type) {
      case "standard":
        return "bg-blue-100 text-blue-800";
      case "assessment":
        return "bg-green-100 text-green-800";
      case "incident":
        return "bg-red-100 text-red-800";
      case "medication":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6" data-testid="visit-documentation">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" data-testid="documentation-title">
            Visit Documentation
          </h2>
          <p className="text-muted-foreground" data-testid="documentation-description">
            Comprehensive visit notes with templates, client conditions, and incident reporting
          </p>
        </div>
        <Button 
          onClick={() => setIsCreatingNote(true)}
          data-testid="button-create-note"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          New Documentation
        </Button>
      </div>

      <Tabs defaultValue="notes" data-testid="documentation-tabs">
        <TabsList>
          <TabsTrigger value="notes" data-testid="tab-notes">Visit Notes</TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
        </TabsList>

        <TabsContent value="notes" className="space-y-6" data-testid="content-notes">
          {/* Visit Selection */}
          <Card data-testid="visit-selection-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ClipboardListIcon className="h-5 w-5" />
                Select Visit
              </CardTitle>
              <CardDescription>Choose a visit to view or create documentation</CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={selectedVisit}
                onValueChange={setSelectedVisit}
                data-testid="select-visit"
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select a visit" />
                </SelectTrigger>
                <SelectContent>
                  {(recentVisits as any[]).map((visit: any) => (
                    <SelectItem key={visit.id} value={visit.id}>
                      {format(new Date(visit.scheduledDate), "PPP")} - {visit.scheduledTime} - Client: {visit.clientId}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Existing Notes */}
          {selectedVisit && (
            <Card data-testid="existing-notes-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileTextIcon className="h-5 w-5" />
                  Existing Documentation
                </CardTitle>
                <CardDescription>
                  {(visitNotes as any[]).length} note(s) for this visit
                </CardDescription>
              </CardHeader>
              <CardContent>
                {(visitNotes as any[]).length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground" data-testid="no-notes">
                    No documentation found for this visit
                  </div>
                ) : (
                  <div className="space-y-4" data-testid="notes-list">
                    {(visitNotes as any[]).map((note: VisitNote) => (
                      <Card key={note.id} className="border-l-4 border-l-blue-500" data-testid={`note-card-${note.id}`}>
                        <CardContent className="pt-4">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <Badge className={getNoteTypeColor(note.noteType)} data-testid={`note-type-${note.id}`}>
                                {note.noteType}
                              </Badge>
                              <span className="text-sm text-muted-foreground" data-testid={`note-date-${note.id}`}>
                                {format(new Date(note.createdAt), "PPp")}
                              </span>
                            </div>

                            <div className="space-y-2">
                              <div data-testid={`note-content-${note.id}`}>
                                <strong>Visit Notes:</strong>
                                <p className="text-sm mt-1">{note.content}</p>
                              </div>

                              {note.clientCondition && (
                                <div data-testid={`client-condition-${note.id}`}>
                                  <strong>Client Condition:</strong>
                                  <p className="text-sm mt-1">{note.clientCondition}</p>
                                </div>
                              )}

                              {note.tasksCompleted.length > 0 && (
                                <div data-testid={`tasks-completed-${note.id}`}>
                                  <strong>Tasks Completed:</strong>
                                  <ul className="text-sm mt-1 list-disc list-inside">
                                    {note.tasksCompleted.map((task, index) => (
                                      <li key={index}>{task}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {note.medicationsAdministered.length > 0 && (
                                <div data-testid={`medications-${note.id}`}>
                                  <strong>Medications Administered:</strong>
                                  <ul className="text-sm mt-1 list-disc list-inside">
                                    {note.medicationsAdministered.map((med, index) => (
                                      <li key={index}>{med}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {note.incidentReports.length > 0 && (
                                <div data-testid={`incidents-${note.id}`}>
                                  <strong>Incident Reports:</strong>
                                  <ul className="text-sm mt-1 list-disc list-inside text-red-600">
                                    {note.incidentReports.map((incident, index) => (
                                      <li key={index}>{incident}</li>
                                    ))}
                                  </ul>
                                </div>
                              )}

                              {note.nextVisitRecommendations && (
                                <div data-testid={`recommendations-${note.id}`}>
                                  <strong>Next Visit Recommendations:</strong>
                                  <p className="text-sm mt-1">{note.nextVisitRecommendations}</p>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-6" data-testid="content-templates">
          <Card data-testid="templates-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TemplateIcon className="h-5 w-5" />
                Documentation Templates
              </CardTitle>
              <CardDescription>Pre-configured templates for different types of visit documentation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="templates-grid">
                {(templates as any[]).map((template: DocumentationTemplate) => (
                  <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`template-card-${template.id}`}>
                    <CardContent className="pt-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium" data-testid={`template-name-${template.id}`}>{template.name}</h4>
                          <Badge variant="outline" data-testid={`template-type-${template.id}`}>
                            {template.templateType}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-muted-foreground" data-testid={`template-description-${template.id}`}>
                          {template.description}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground" data-testid={`template-usage-${template.id}`}>
                            Used {template.usageCount} times
                          </span>
                          <Button
                            size="sm"
                            onClick={() => {
                              setSelectedTemplate(template.id);
                              loadTemplate(template.id);
                              setIsCreatingNote(true);
                            }}
                            data-testid={`button-use-template-${template.id}`}
                          >
                            Use Template
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Create New Note Form */}
      {isCreatingNote && (
        <Card data-testid="note-form-card">
          <CardHeader>
            <CardTitle>Create Visit Documentation</CardTitle>
            <CardDescription>
              Document visit details, client condition, tasks completed, and any incidents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6" data-testid="note-form">
              {/* Template Selection */}
              <div className="space-y-2">
                <Label htmlFor="template">Template (Optional)</Label>
                <Select
                  value={selectedTemplate}
                  onValueChange={(value) => {
                    setSelectedTemplate(value);
                    loadTemplate(value);
                  }}
                  data-testid="select-template"
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a template" />
                  </SelectTrigger>
                  <SelectContent>
                    {(templates as any[]).map((template: DocumentationTemplate) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name} - {template.templateType}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              {/* Note Type */}
              <div className="space-y-2">
                <Label htmlFor="noteType">Note Type</Label>
                <Select
                  value={newNote.noteType}
                  onValueChange={(value) => setNewNote({ ...newNote, noteType: value })}
                  data-testid="select-note-type"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="standard">Standard Visit Note</SelectItem>
                    <SelectItem value="assessment">Assessment</SelectItem>
                    <SelectItem value="incident">Incident Report</SelectItem>
                    <SelectItem value="medication">Medication Administration</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Visit Content */}
              <div className="space-y-2">
                <Label htmlFor="content">Visit Notes</Label>
                <Textarea
                  value={newNote.content}
                  onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                  placeholder="Detailed notes about the visit..."
                  rows={4}
                  required
                  data-testid="textarea-content"
                />
              </div>

              {/* Client Condition */}
              <div className="space-y-2">
                <Label htmlFor="clientCondition">Client Condition</Label>
                <Textarea
                  value={newNote.clientCondition}
                  onChange={(e) => setNewNote({ ...newNote, clientCondition: e.target.value })}
                  placeholder="Describe the client's current condition and any changes..."
                  rows={3}
                  data-testid="textarea-client-condition"
                />
              </div>

              {/* Tasks Completed */}
              <div className="space-y-2">
                <Label>Tasks Completed</Label>
                <div className="flex gap-2">
                  <Input
                    value={newTask}
                    onChange={(e) => setNewTask(e.target.value)}
                    placeholder="Add a completed task..."
                    data-testid="input-new-task"
                  />
                  <Button type="button" onClick={addTask} data-testid="button-add-task">
                    Add
                  </Button>
                </div>
                {newNote.tasksCompleted.length > 0 && (
                  <div className="space-y-1" data-testid="tasks-list">
                    {newNote.tasksCompleted.map((task, index) => (
                      <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                        <span className="text-sm">{task}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeTask(index)}
                          data-testid={`button-remove-task-${index}`}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Medications Administered */}
              <div className="space-y-2">
                <Label>Medications Administered</Label>
                <div className="flex gap-2">
                  <Input
                    value={newMedication}
                    onChange={(e) => setNewMedication(e.target.value)}
                    placeholder="Add medication administered..."
                    data-testid="input-new-medication"
                  />
                  <Button type="button" onClick={addMedication} data-testid="button-add-medication">
                    Add
                  </Button>
                </div>
                {newNote.medicationsAdministered.length > 0 && (
                  <div className="space-y-1" data-testid="medications-list">
                    {newNote.medicationsAdministered.map((medication, index) => (
                      <div key={index} className="flex items-center justify-between bg-muted p-2 rounded">
                        <span className="text-sm">{medication}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMedication(index)}
                          data-testid={`button-remove-medication-${index}`}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Incident Reports */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <AlertTriangleIcon className="h-4 w-4 text-red-500" />
                  Incident Reports
                </Label>
                <div className="flex gap-2">
                  <Input
                    value={newIncident}
                    onChange={(e) => setNewIncident(e.target.value)}
                    placeholder="Report any incidents or unusual situations..."
                    data-testid="input-new-incident"
                  />
                  <Button type="button" onClick={addIncident} data-testid="button-add-incident">
                    Add
                  </Button>
                </div>
                {newNote.incidentReports.length > 0 && (
                  <div className="space-y-1" data-testid="incidents-list">
                    {newNote.incidentReports.map((incident, index) => (
                      <div key={index} className="flex items-center justify-between bg-red-50 p-2 rounded border border-red-200">
                        <span className="text-sm text-red-800">{incident}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeIncident(index)}
                          data-testid={`button-remove-incident-${index}`}
                        >
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Next Visit Recommendations */}
              <div className="space-y-2">
                <Label htmlFor="recommendations">Next Visit Recommendations</Label>
                <Textarea
                  value={newNote.nextVisitRecommendations}
                  onChange={(e) => setNewNote({ ...newNote, nextVisitRecommendations: e.target.value })}
                  placeholder="Recommendations for the next visit..."
                  rows={2}
                  data-testid="textarea-recommendations"
                />
              </div>

              {/* Digital Signatures */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="caregiverSignature">Caregiver Signature</Label>
                  <Input
                    value={newNote.caregiverSignature}
                    onChange={(e) => setNewNote({ ...newNote, caregiverSignature: e.target.value })}
                    placeholder="Your digital signature"
                    required
                    data-testid="input-caregiver-signature"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="clientSignature">Client/Family Signature (Optional)</Label>
                  <Input
                    value={newNote.clientSignature}
                    onChange={(e) => setNewNote({ ...newNote, clientSignature: e.target.value })}
                    placeholder="Client or family member signature"
                    data-testid="input-client-signature"
                  />
                </div>
              </div>

              <Separator />

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsCreatingNote(false);
                    resetForm();
                  }}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createNoteMutation.isPending}
                  data-testid="button-save"
                >
                  <SaveIcon className="h-4 w-4 mr-2" />
                  {createNoteMutation.isPending ? "Saving..." : "Save Documentation"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}