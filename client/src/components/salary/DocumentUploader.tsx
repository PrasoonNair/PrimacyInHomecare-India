import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Upload, FileText, X, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface DocumentUploaderProps {
  category?: string;
  clientId?: string;
  staffId?: string;
  showTitle?: boolean;
}

interface UploadedDocument {
  id: string;
  fileName: string;
  category: string;
  size: number;
  uploadedAt: string;
  status: "uploading" | "completed" | "failed";
}

const DOCUMENT_CATEGORIES = [
  { value: "employment_contract", label: "Employment Contract" },
  { value: "wage_agreement", label: "Wage Agreement" },
  { value: "performance_review", label: "Performance Review" },
  { value: "salary_adjustment", label: "Salary Adjustment" },
  { value: "compliance_report", label: "Compliance Report" },
  { value: "tax_documentation", label: "Tax Documentation" },
  { value: "timesheet", label: "Timesheet" },
  { value: "payroll_summary", label: "Payroll Summary" },
  { value: "billing_invoice", label: "Billing Invoice" },
  { value: "payment_record", label: "Payment Record" },
];

export function DocumentUploader({ 
  category, 
  clientId, 
  staffId, 
  showTitle = true 
}: DocumentUploaderProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState(category || "");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploadedDocs, setUploadedDocs] = useState<UploadedDocument[]>([]);

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/documents/salary/upload", formData);
      return response.json() as Promise<{ id: string; fileName: string; uploadedAt: string }>;
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Document Uploaded",
        description: "The document has been uploaded successfully.",
      });
      
      // Update uploaded docs list
      const fileName = (variables.get('file') as File)?.name || 'Unknown';
      const newDoc: UploadedDocument = {
        id: data.id,
        fileName,
        category: selectedCategory,
        size: (variables.get('file') as File)?.size || 0,
        uploadedAt: new Date().toISOString(),
        status: "completed"
      };
      
      setUploadedDocs(prev => [...prev, newDoc]);
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
    onError: (error: any) => {
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setSelectedFiles(files);
  };

  const handleUpload = () => {
    if (!selectedCategory) {
      toast({
        title: "Select Category",
        description: "Please select a document category.",
        variant: "destructive",
      });
      return;
    }

    if (selectedFiles.length === 0) {
      toast({
        title: "Select Files",
        description: "Please select files to upload.",
        variant: "destructive",
      });
      return;
    }

    selectedFiles.forEach(file => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', selectedCategory);
      if (clientId) formData.append('clientId', clientId);
      if (staffId) formData.append('staffId', staffId);
      
      uploadMutation.mutate(formData);
    });
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center">
            <Upload className="h-5 w-5 mr-2" />
            Document Upload
          </CardTitle>
          <CardDescription>
            Upload salary and billing documentation for compliance and verification
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="category-select">Document Category</Label>
          <Select
            value={selectedCategory}
            onValueChange={setSelectedCategory}
          >
            <SelectTrigger data-testid="select-document-category">
              <SelectValue placeholder="Select document category" />
            </SelectTrigger>
            <SelectContent>
              {DOCUMENT_CATEGORIES.map(cat => (
                <SelectItem key={cat.value} value={cat.value}>
                  {cat.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="file-input">Select Files</Label>
          <Input
            id="file-input"
            type="file"
            multiple
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={handleFileSelect}
            data-testid="input-file-upload"
          />
          <p className="text-xs text-gray-500">
            Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB per file)
          </p>
        </div>

        {selectedFiles.length > 0 && (
          <div className="space-y-2">
            <Label>Selected Files</Label>
            <div className="space-y-2">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded-lg">
                  <div className="flex items-center space-x-2">
                    <FileText className="h-4 w-4 text-gray-400" />
                    <div className="text-sm">
                      <div className="font-medium">{file.name}</div>
                      <div className="text-gray-500">{formatFileSize(file.size)}</div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => removeFile(index)}
                    data-testid={`button-remove-file-${index}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        <Button 
          onClick={handleUpload}
          disabled={uploadMutation.isPending || !selectedCategory || selectedFiles.length === 0}
          className="w-full"
          data-testid="button-upload-documents"
        >
          {uploadMutation.isPending ? "Uploading..." : `Upload ${selectedFiles.length} File(s)`}
        </Button>

        {uploadedDocs.length > 0 && (
          <div className="space-y-2">
            <Label>Recently Uploaded</Label>
            <div className="space-y-2">
              {uploadedDocs.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <div className="text-sm">
                      <div className="font-medium">{doc.fileName}</div>
                      <div className="text-gray-500">
                        {DOCUMENT_CATEGORIES.find(cat => cat.value === doc.category)?.label}
                      </div>
                    </div>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Uploaded
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <h4 className="font-semibold text-sm mb-2">Compliance Guidelines</h4>
          <ul className="text-xs space-y-1 text-gray-600 dark:text-gray-400">
            <li>• All salary agreements must be signed and dated</li>
            <li>• Performance reviews should include quantitative metrics</li>
            <li>• Tax documentation must be current (within 12 months)</li>
            <li>• Employment contracts require HR approval</li>
            <li>• Timesheet records should match billing hours</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}