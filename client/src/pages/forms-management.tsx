import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FormRenderer, FormValidator, BrandedFormWrapper } from "@/components/form-renderer";
import { BrandedHeader } from "@/components/branded-header";
import { DEFAULT_FORMS } from "@/lib/form-schemas";
import { Edit, Eye, Save, Plus, FileText, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function FormsManagement() {
  const { toast } = useToast();
  const [selectedForm, setSelectedForm] = useState<any>(null);
  const [editingForm, setEditingForm] = useState<any>(null);
  const [previewData, setPreviewData] = useState<any>({});
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newFormData, setNewFormData] = useState({
    name: "",
    code: "",
    category: "intake",
    schema: {}
  });

  // Fetch forms
  const { data: forms = [], isLoading } = useQuery({
    queryKey: ['/api/forms'],
    queryFn: async () => {
      const res = await fetch('/api/forms', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  // Create form mutation
  const createFormMutation = useMutation({
    mutationFn: async (formData: any) => {
      return apiRequest('/api/forms', {
        method: 'POST',
        body: JSON.stringify(formData)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forms'] });
      setIsCreateOpen(false);
      toast({
        title: "Form created",
        description: "The form has been created successfully"
      });
    }
  });

  // Update form mutation
  const updateFormMutation = useMutation({
    mutationFn: async ({ id, ...data }: any) => {
      return apiRequest(`/api/forms/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forms'] });
      setIsEditOpen(false);
      toast({
        title: "Form updated",
        description: "The form has been updated successfully"
      });
    }
  });

  // Initialize forms if none exist
  const initializeFormsMutation = useMutation({
    mutationFn: async () => {
      const promises = DEFAULT_FORMS.map(form => 
        apiRequest('/api/forms', {
          method: 'POST',
          body: JSON.stringify(form)
        })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/forms'] });
      toast({
        title: "Forms initialized",
        description: "Default forms have been loaded successfully"
      });
    }
  });

  const groupedForms = forms.reduce((acc: any, form: any) => {
    if (!acc[form.category]) acc[form.category] = [];
    acc[form.category].push(form);
    return acc;
  }, {});

  const categories = Object.keys(groupedForms);

  return (
    <div className="p-6 space-y-6">
      <BrandedHeader 
        title="Forms Management" 
        subtitle="Configure and manage system forms" 
      />
      <div className="flex items-center justify-end">
        <div className="space-x-2">
          {forms.length === 0 && (
            <Button onClick={() => initializeFormsMutation.mutate()} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Load Default Forms
            </Button>
          )}
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Form
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Form</DialogTitle>
                <DialogDescription>Design a new form schema</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Form Name</Label>
                  <Input
                    value={newFormData.name}
                    onChange={(e) => setNewFormData({ ...newFormData, name: e.target.value })}
                    placeholder="e.g., Client Assessment"
                  />
                </div>
                <div>
                  <Label>Form Code</Label>
                  <Input
                    value={newFormData.code}
                    onChange={(e) => setNewFormData({ ...newFormData, code: e.target.value })}
                    placeholder="e.g., client_assessment"
                  />
                </div>
                <div>
                  <Label>Category</Label>
                  <Input
                    value={newFormData.category}
                    onChange={(e) => setNewFormData({ ...newFormData, category: e.target.value })}
                    placeholder="e.g., intake"
                  />
                </div>
                <div>
                  <Label>Schema (JSON)</Label>
                  <textarea
                    className="w-full h-64 p-2 border rounded"
                    value={JSON.stringify(newFormData.schema, null, 2)}
                    onChange={(e) => {
                      try {
                        setNewFormData({ ...newFormData, schema: JSON.parse(e.target.value) });
                      } catch {}
                    }}
                    placeholder="Paste JSON Schema here..."
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => createFormMutation.mutate(newFormData)}
                  disabled={!newFormData.name || !newFormData.code}
                >
                  Create Form
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Tabs defaultValue={categories[0] || "all"}>
          <TabsList>
            {categories.map(category => (
              <TabsTrigger key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </TabsTrigger>
            ))}
          </TabsList>

          {categories.map(category => (
            <TabsContent key={category} value={category}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groupedForms[category].map((form: any) => (
                  <Card key={form.id} data-testid={`card-form-${form.code}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="flex items-center space-x-2">
                            <FileText className="h-5 w-5" />
                            <span>{form.name}</span>
                          </CardTitle>
                          <CardDescription>
                            Code: {form.code}
                          </CardDescription>
                        </div>
                        <Badge variant={form.isActive ? "default" : "secondary"}>
                          {form.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="text-sm text-muted-foreground">
                          Version: {form.version || 1}
                        </div>
                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setSelectedForm(form);
                              setPreviewData({});
                              setIsPreviewOpen(true);
                            }}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            Preview
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setEditingForm(form);
                              setIsEditOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* Preview Dialog */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedForm?.name} - Preview</DialogTitle>
            <DialogDescription>
              Test the form with sample data
            </DialogDescription>
          </DialogHeader>
          {selectedForm && (
            <div className="space-y-6">
              <BrandedFormWrapper
                title={selectedForm.name}
                description="Form Preview"
                schema={selectedForm.schema}
                value={previewData}
                onChange={setPreviewData}
                compact={true}
              />
              <div className="border-t pt-4">
                <h3 className="font-medium mb-2">Validation Status</h3>
                <FormValidator schema={selectedForm.schema} data={previewData} />
              </div>
              <div className="border-t pt-4">
                <h3 className="font-medium mb-2">Form Data (JSON)</h3>
                <pre className="bg-gray-50 p-4 rounded text-sm overflow-x-auto">
                  {JSON.stringify(previewData, null, 2)}
                </pre>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPreviewOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Form Schema</DialogTitle>
            <DialogDescription>
              Modify the form configuration
            </DialogDescription>
          </DialogHeader>
          {editingForm && (
            <div className="space-y-4">
              <div>
                <Label>Form Name</Label>
                <Input
                  value={editingForm.name}
                  onChange={(e) => setEditingForm({ ...editingForm, name: e.target.value })}
                />
              </div>
              <div>
                <Label>Schema (JSON)</Label>
                <textarea
                  className="w-full h-96 p-2 border rounded font-mono text-sm"
                  value={JSON.stringify(editingForm.schema, null, 2)}
                  onChange={(e) => {
                    try {
                      setEditingForm({ ...editingForm, schema: JSON.parse(e.target.value) });
                    } catch {}
                  }}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => updateFormMutation.mutate(editingForm)}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}