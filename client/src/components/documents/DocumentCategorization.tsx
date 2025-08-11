import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FileText, Folder, Tag, Search, Filter, Plus, Edit2, Trash2, File, Image, FileVideo } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Document {
  id: string;
  name: string;
  category: string;
  type: string;
  size: number;
  uploadDate: string;
  tags: string[];
  clientId?: string;
  clientName?: string;
  description?: string;
}

interface Category {
  id: string;
  name: string;
  description: string;
  color: string;
  documentCount: number;
  icon: string;
}

const predefinedCategories: Category[] = [
  {
    id: "medical",
    name: "Medical Records",
    description: "Patient medical history, test results, prescriptions",
    color: "bg-red-100 text-red-800",
    documentCount: 45,
    icon: "FileText"
  },
  {
    id: "legal",
    name: "Legal Documents",
    description: "Contracts, agreements, legal notices",
    color: "bg-blue-100 text-blue-800",
    documentCount: 23,
    icon: "File"
  },
  {
    id: "consent",
    name: "Consent Forms",
    description: "Patient consent forms and approvals",
    color: "bg-green-100 text-green-800",
    documentCount: 67,
    icon: "FileText"
  },
  {
    id: "assessment",
    name: "Assessment Reports",
    description: "Care assessments and evaluations",
    color: "bg-purple-100 text-purple-800",
    documentCount: 34,
    icon: "FileText"
  },
  {
    id: "care-plan",
    name: "Care Plans",
    description: "Individual care plans and schedules",
    color: "bg-orange-100 text-orange-800",
    documentCount: 29,
    icon: "FileText"
  },
  {
    id: "insurance",
    name: "Insurance Documents",
    description: "Insurance claims, policies, approvals",
    color: "bg-indigo-100 text-indigo-800",
    documentCount: 18,
    icon: "File"
  },
  {
    id: "identification",
    name: "Identification",
    description: "ID cards, passports, verification documents",
    color: "bg-yellow-100 text-yellow-800",
    documentCount: 12,
    icon: "File"
  },
  {
    id: "photos",
    name: "Photos",
    description: "Patient photos, wound documentation",
    color: "bg-pink-100 text-pink-800",
    documentCount: 56,
    icon: "Image"
  }
];

const mockDocuments: Document[] = [
  {
    id: "1",
    name: "Comprehensive Medical History.pdf",
    category: "medical",
    type: "application/pdf",
    size: 2048576,
    uploadDate: "2025-01-10",
    tags: ["history", "chronic-conditions", "medications"],
    clientId: "client_1",
    clientName: "Ramesh Patel",
    description: "Complete medical history including chronic conditions and current medications"
  },
  {
    id: "2",
    name: "Consent for Care Services.pdf",
    category: "consent",
    type: "application/pdf",
    size: 512000,
    uploadDate: "2025-01-09",
    tags: ["consent", "care-services", "signed"],
    clientId: "client_1",
    clientName: "Ramesh Patel",
    description: "Signed consent form for in-home care services"
  }
];

export function DocumentCategorization() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data for demonstration
  const documents = mockDocuments;
  const categories = predefinedCategories;

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image;
    if (type.startsWith('video/')) return FileVideo;
    return FileText;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         doc.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || doc.category === selectedCategory;
    const matchesTags = selectedTags.length === 0 || selectedTags.some(tag => doc.tags.includes(tag));
    
    return matchesSearch && matchesCategory && matchesTags;
  });

  const allTags = Array.from(new Set(documents.flatMap(doc => doc.tags)));

  const handleRecategorize = (documentId: string, newCategory: string) => {
    toast({
      title: "Document Recategorized",
      description: "Document has been moved to the new category successfully",
    });
    queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Category Overview</TabsTrigger>
          <TabsTrigger value="documents">Document Browser</TabsTrigger>
          <TabsTrigger value="manage">Manage Categories</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {categories.map((category) => (
              <Card key={category.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Folder className="h-8 w-8 text-blue-500" />
                    <Badge className={category.color}>
                      {category.documentCount}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardTitle className="text-lg mb-1">{category.name}</CardTitle>
                  <CardDescription className="text-sm">
                    {category.description}
                  </CardDescription>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full mt-3"
                    onClick={() => setSelectedCategory(category.id)}
                  >
                    View Documents
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          {/* Search and Filter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Search & Filter Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="search">Search Documents</Label>
                  <Input
                    id="search"
                    placeholder="Search by name, client, or description..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category-filter">Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tags</Label>
                  <div className="flex flex-wrap gap-1">
                    {allTags.slice(0, 6).map((tag) => (
                      <Badge
                        key={tag}
                        variant={selectedTags.includes(tag) ? "default" : "outline"}
                        className="cursor-pointer"
                        onClick={() => {
                          setSelectedTags(prev => 
                            prev.includes(tag) 
                              ? prev.filter(t => t !== tag)
                              : [...prev, tag]
                          );
                        }}
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Documents Table */}
          <Card>
            <CardHeader>
              <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Size</TableHead>
                    <TableHead>Upload Date</TableHead>
                    <TableHead>Tags</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDocuments.map((document) => {
                    const FileIcon = getFileIcon(document.type);
                    const category = categories.find(c => c.id === document.category);
                    
                    return (
                      <TableRow key={document.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <FileIcon className="h-5 w-5 text-blue-500" />
                            <div>
                              <div className="font-medium">{document.name}</div>
                              {document.description && (
                                <div className="text-sm text-gray-500">{document.description}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={category?.color}>
                            {category?.name}
                          </Badge>
                        </TableCell>
                        <TableCell>{document.clientName}</TableCell>
                        <TableCell>{formatFileSize(document.size)}</TableCell>
                        <TableCell>{new Date(document.uploadDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <div className="flex gap-1 flex-wrap">
                            {document.tags.slice(0, 3).map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                            {document.tags.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{document.tags.length - 3}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button variant="ghost" size="sm">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Manage Categories
              </CardTitle>
              <CardDescription>
                Create, edit, and organize document categories
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Button className="w-full md:w-auto">
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Category
                </Button>
                
                <div className="grid gap-4">
                  {categories.map((category) => (
                    <div key={category.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Folder className="h-6 w-6 text-blue-500" />
                        <div>
                          <div className="font-medium">{category.name}</div>
                          <div className="text-sm text-gray-500">{category.description}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={category.color}>
                          {category.documentCount} docs
                        </Badge>
                        <Button variant="ghost" size="sm">
                          <Edit2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}