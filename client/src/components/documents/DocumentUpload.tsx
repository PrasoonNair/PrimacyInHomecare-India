import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { FileText, Upload, File, Image, FileVideo, Music, Archive, X, Check, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  category: string;
  description?: string;
  uploadProgress: number;
  status: 'uploading' | 'completed' | 'error';
  url?: string;
}

const documentCategories = [
  { value: "medical", label: "Medical Records", icon: FileText },
  { value: "legal", label: "Legal Documents", icon: File },
  { value: "consent", label: "Consent Forms", icon: FileText },
  { value: "assessment", label: "Assessment Reports", icon: FileText },
  { value: "care-plan", label: "Care Plans", icon: FileText },
  { value: "insurance", label: "Insurance Documents", icon: File },
  { value: "identification", label: "Identification", icon: File },
  { value: "photos", label: "Photos", icon: Image },
  { value: "videos", label: "Videos", icon: FileVideo },
  { value: "other", label: "Other", icon: Archive },
];

const maxFileSize = 10 * 1024 * 1024; // 10MB
const allowedTypes = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/jpg',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'video/mp4',
  'video/quicktime'
];

export function DocumentUpload() {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const response = await apiRequest("POST", "/api/documents/upload", formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Upload Successful",
        description: "Document has been uploaded successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
    },
    onError: (error) => {
      toast({
        title: "Upload Failed",
        description: "Failed to upload document. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image;
    if (type.startsWith('video/')) return FileVideo;
    if (type.startsWith('audio/')) return Music;
    if (type.includes('pdf')) return FileText;
    return File;
  };

  const validateFile = (file: File): string | null => {
    if (file.size > maxFileSize) {
      return `File size must be less than ${maxFileSize / 1024 / 1024}MB`;
    }
    if (!allowedTypes.includes(file.type)) {
      return "File type not supported";
    }
    return null;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    
    files.forEach((file) => {
      const validation = validateFile(file);
      if (validation) {
        toast({
          title: "File Validation Error",
          description: `${file.name}: ${validation}`,
          variant: "destructive",
        });
        return;
      }

      const fileId = Math.random().toString(36).substr(2, 9);
      const newFile: UploadedFile = {
        id: fileId,
        name: file.name,
        size: file.size,
        type: file.type,
        category: selectedCategory,
        description,
        uploadProgress: 0,
        status: 'uploading',
      };

      setUploadedFiles(prev => [...prev, newFile]);

      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setUploadedFiles(prev => prev.map(f => {
          if (f.id === fileId) {
            const newProgress = Math.min(f.uploadProgress + Math.random() * 20, 100);
            if (newProgress >= 100) {
              clearInterval(progressInterval);
              handleFileUpload(file, fileId);
              return { ...f, uploadProgress: 100, status: 'completed' as const };
            }
            return { ...f, uploadProgress: newProgress };
          }
          return f;
        }));
      }, 500);
    });

    // Reset form
    event.target.value = '';
  };

  const handleFileUpload = async (file: File, fileId: string) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', selectedCategory);
      formData.append('description', description);
      
      await uploadMutation.mutateAsync(formData);
      
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId 
          ? { ...f, status: 'completed' as const, url: `/api/documents/${fileId}` }
          : f
      ));
    } catch (error) {
      setUploadedFiles(prev => prev.map(f => 
        f.id === fileId 
          ? { ...f, status: 'error' as const }
          : f
      ));
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload New Document</CardTitle>
          <CardDescription>
            Upload documents securely to the cloud storage system
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Document Category</Label>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {documentCategories.map((category) => {
                    const Icon = category.icon;
                    return (
                      <SelectItem key={category.value} value={category.value}>
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4" />
                          {category.label}
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                placeholder="Brief description of the document"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="min-h-[40px]"
              />
            </div>
          </div>

          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
            <div className="text-center">
              <Upload className="mx-auto h-12 w-12 text-gray-400" />
              <div className="mt-4">
                <Label htmlFor="file-upload" className="cursor-pointer">
                  <span className="mt-2 block text-sm font-medium text-gray-900">
                    Click to upload or drag and drop
                  </span>
                  <span className="mt-1 block text-sm text-gray-500">
                    PDF, DOC, DOCX, JPG, PNG, MP4 up to 10MB
                  </span>
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.mp4,.mov"
                  onChange={handleFileSelect}
                  className="hidden"
                  disabled={!selectedCategory}
                />
              </div>
              {!selectedCategory && (
                <p className="mt-2 text-sm text-red-500">
                  Please select a category before uploading files
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Upload Progress */}
      {uploadedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Upload Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {uploadedFiles.map((file) => {
                const FileIcon = getFileIcon(file.type);
                return (
                  <div key={file.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                    <FileIcon className="h-8 w-8 text-blue-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {file.name}
                        </p>
                        <div className="flex items-center space-x-2">
                          {file.status === 'uploading' && (
                            <AlertCircle className="h-4 w-4 text-blue-500" />
                          )}
                          {file.status === 'completed' && (
                            <Check className="h-4 w-4 text-green-500" />
                          )}
                          {file.status === 'error' && (
                            <AlertCircle className="h-4 w-4 text-red-500" />
                          )}
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removeFile(file.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{formatFileSize(file.size)}</span>
                        <Badge variant="outline">
                          {documentCategories.find(c => c.value === file.category)?.label}
                        </Badge>
                      </div>
                      {file.status === 'uploading' && (
                        <Progress value={file.uploadProgress} className="mt-2" />
                      )}
                      {file.description && (
                        <p className="text-sm text-gray-600 mt-1">{file.description}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Storage Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Storage Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">10MB</div>
              <div className="text-sm text-gray-500">Max File Size</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">Unlimited</div>
              <div className="text-sm text-gray-500">Storage Space</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">Secure</div>
              <div className="text-sm text-gray-500">Encrypted Storage</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}