import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, 
  Upload, 
  Download, 
  Search,
  Filter,
  FolderOpen,
  File,
  FileImage,
  FilePlus,
  Trash2,
  Eye,
  Edit,
  Share2,
  Lock,
  Clock,
  User
} from "lucide-react";
import { useState } from "react";

interface Document {
  id: string;
  name: string;
  type: 'pdf' | 'doc' | 'image' | 'spreadsheet' | 'other';
  category: string;
  size: string;
  uploadedBy: string;
  uploadedDate: string;
  lastModified: string;
  status: 'active' | 'archived' | 'pending';
  confidential: boolean;
  sharedWith: string[];
}

export function DocumentManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Sample documents
  const documents: Document[] = [
    {
      id: "1",
      name: "Client Assessment Form - Sharma",
      type: 'pdf',
      category: 'Clinical',
      size: "2.4 MB",
      uploadedBy: "Dr. Patel",
      uploadedDate: "2025-08-05",
      lastModified: "2025-08-06",
      status: 'active',
      confidential: true,
      sharedWith: ["Nurse Anjali", "Admin"]
    },
    {
      id: "2",
      name: "Care Plan Template",
      type: 'doc',
      category: 'Templates',
      size: "156 KB",
      uploadedBy: "Admin",
      uploadedDate: "2025-07-20",
      lastModified: "2025-07-20",
      status: 'active',
      confidential: false,
      sharedWith: ["All Staff"]
    },
    {
      id: "3",
      name: "Medical Certificate - Kumar",
      type: 'image',
      category: 'Medical Records',
      size: "1.2 MB",
      uploadedBy: "Care Team",
      uploadedDate: "2025-08-03",
      lastModified: "2025-08-03",
      status: 'active',
      confidential: true,
      sharedWith: ["Dr. Singh", "Nurse Priya"]
    },
    {
      id: "4",
      name: "Staff Training Manual",
      type: 'pdf',
      category: 'Training',
      size: "5.8 MB",
      uploadedBy: "HR Department",
      uploadedDate: "2025-06-15",
      lastModified: "2025-07-10",
      status: 'active',
      confidential: false,
      sharedWith: ["All Staff"]
    },
    {
      id: "5",
      name: "Invoice August 2025",
      type: 'spreadsheet',
      category: 'Finance',
      size: "245 KB",
      uploadedBy: "Finance Team",
      uploadedDate: "2025-08-01",
      lastModified: "2025-08-05",
      status: 'pending',
      confidential: true,
      sharedWith: ["Finance Manager", "Admin"]
    }
  ];

  // Document categories
  const categories = [
    { name: 'All', count: documents.length },
    { name: 'Clinical', count: documents.filter(d => d.category === 'Clinical').length },
    { name: 'Medical Records', count: documents.filter(d => d.category === 'Medical Records').length },
    { name: 'Finance', count: documents.filter(d => d.category === 'Finance').length },
    { name: 'Training', count: documents.filter(d => d.category === 'Training').length },
    { name: 'Templates', count: documents.filter(d => d.category === 'Templates').length }
  ];

  // Storage info
  const storageInfo = {
    used: 2.8,
    total: 10,
    percentage: 28
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileText className="h-5 w-5 text-red-600" />;
      case 'doc': return <File className="h-5 w-5 text-blue-600" />;
      case 'image': return <FileImage className="h-5 w-5 text-green-600" />;
      case 'spreadsheet': return <FileText className="h-5 w-5 text-green-700" />;
      default: return <File className="h-5 w-5 text-gray-600" />;
    }
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || doc.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Document Management</h2>
          <p className="text-gray-600">Organize and manage all your documents</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
          <Button>
            <FilePlus className="h-4 w-4 mr-2" />
            New Document
          </Button>
        </div>
      </div>

      {/* Storage Info */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-gray-600">Storage Usage</p>
              <p className="text-2xl font-bold">{storageInfo.used} GB / {storageInfo.total} GB</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">{storageInfo.percentage}% used</p>
            </div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-600 h-3 rounded-full"
              style={{ width: `${storageInfo.percentage}%` }}
            />
          </div>
        </CardContent>
      </Card>

      {/* Search and Filter */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="search">Search Documents</Label>
              <div className="relative mt-1">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2 items-end">
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Filter
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Categories Sidebar */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {categories.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name === 'All' ? 'all' : category.name)}
                  className={`w-full flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 transition-colors ${
                    (selectedCategory === 'all' && category.name === 'All') || 
                    selectedCategory === category.name ? 'bg-blue-50 text-blue-600' : ''
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FolderOpen className="h-4 w-4" />
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <Badge variant="outline">{category.count}</Badge>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Documents List */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[600px]">
                <div className="space-y-3">
                  {filteredDocuments.map((doc) => (
                    <div key={doc.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getFileIcon(doc.type)}
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-medium">{doc.name}</p>
                              {doc.confidential && (
                                <Lock className="h-4 w-4 text-gray-500" />
                              )}
                              <Badge variant={
                                doc.status === 'active' ? 'default' : 
                                doc.status === 'pending' ? 'secondary' : 
                                'outline'
                              }>
                                {doc.status}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-4 text-sm text-gray-600">
                              <span className="flex items-center gap-1">
                                <User className="h-3 w-3" />
                                {doc.uploadedBy}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {doc.uploadedDate}
                              </span>
                              <span>{doc.size}</span>
                              <Badge variant="outline">{doc.category}</Badge>
                            </div>
                            {doc.sharedWith.length > 0 && (
                              <div className="flex items-center gap-2 mt-2">
                                <Share2 className="h-3 w-3 text-gray-500" />
                                <span className="text-xs text-gray-500">
                                  Shared with: {doc.sharedWith.join(", ")}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="ghost">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Upload className="h-4 w-4 text-green-600" />
                  <span><strong>Dr. Patel</strong> uploaded "Patient Report July.pdf"</span>
                  <span className="text-gray-500">2 hours ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Edit className="h-4 w-4 text-blue-600" />
                  <span><strong>Admin</strong> modified "Care Plan Template.doc"</span>
                  <span className="text-gray-500">5 hours ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Download className="h-4 w-4 text-purple-600" />
                  <span><strong>Nurse Anjali</strong> downloaded "Training Manual.pdf"</span>
                  <span className="text-gray-500">1 day ago</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Share2 className="h-4 w-4 text-orange-600" />
                  <span><strong>Finance Team</strong> shared "Budget Report.xlsx" with 3 people</span>
                  <span className="text-gray-500">2 days ago</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default DocumentManagement;