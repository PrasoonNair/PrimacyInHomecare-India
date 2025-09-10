import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  FileText, Search, UserPlus, ClipboardCheck, Target, AlertTriangle,
  Receipt, FileSignature, Users, Briefcase, Shield, DollarSign,
  ChevronRight, Clock, Star, TrendingUp
} from "lucide-react";
import { Link } from "wouter";

// Form categories with their forms
const formCategories = {
  intake: {
    name: "Client Intake",
    icon: UserPlus,
    color: "bg-blue-50 border-blue-200",
    forms: [
      {
        id: "client-registration",
        name: "Client Registration & Intake",
        description: "Register new clients and capture initial information",
        path: "/forms/client-registration",
        icon: UserPlus,
        priority: "high",
        estimatedTime: "15 mins",
        usage: "daily"
      }
    ]
  },
  assessment: {
    name: "Clinical Assessment", 
    icon: ClipboardCheck,
    color: "bg-green-50 border-green-200",
    forms: [
      {
        id: "geriatric-assessment",
        name: "Geriatric In-Home Assessment",
        description: "Comprehensive assessment for elderly care needs",
        path: "/forms/geriatric-assessment",
        icon: ClipboardCheck,
        priority: "high",
        estimatedTime: "45 mins",
        usage: "weekly"
      }
    ]
  },
  care: {
    name: "Care Planning",
    icon: Target,
    color: "bg-purple-50 border-purple-200",
    forms: [
      {
        id: "care-plan",
        name: "Care Plan Development",
        description: "Create personalized care plans based on assessments",
        path: "/forms/care-plan",
        icon: Target,
        priority: "high",
        estimatedTime: "30 mins",
        usage: "weekly"
      }
    ]
  },
  incident: {
    name: "Incidents & Exceptions",
    icon: AlertTriangle,
    color: "bg-red-50 border-red-200",
    forms: [
      {
        id: "incident-report",
        name: "Incident Report",
        description: "Report and document incidents, accidents, or concerns",
        path: "/forms/incident-report",
        icon: AlertTriangle,
        priority: "urgent",
        estimatedTime: "20 mins",
        usage: "as-needed"
      }
    ]
  },
  agreements: {
    name: "Service Agreements",
    icon: FileSignature,
    color: "bg-indigo-50 border-indigo-200",
    forms: [
      {
        id: "service-agreement",
        name: "Service Agreement",
        description: "Create service agreements with pricing and terms",
        path: "/forms/service-agreement",
        icon: FileSignature,
        priority: "medium",
        estimatedTime: "25 mins",
        usage: "weekly"
      },
      {
        id: "care-package",
        name: "Care Package Proposal",
        description: "Design Bronze, Silver, or Gold care packages",
        path: "/forms/care-package",
        icon: Briefcase,
        priority: "medium",
        estimatedTime: "20 mins",
        usage: "weekly"
      }
    ]
  },
  compliance: {
    name: "Compliance & Legal",
    icon: Shield,
    color: "bg-gray-50 border-gray-200",
    forms: [
      {
        id: "staff-compliance",
        name: "Staff Compliance",
        description: "Track staff certifications and compliance documents",
        path: "/forms/staff-compliance",
        icon: Shield,
        priority: "medium",
        estimatedTime: "10 mins",
        usage: "monthly"
      },
      {
        id: "indian-compliance",
        name: "Indian Compliance & Consent",
        description: "Manage GDPR, Aadhaar, and consent requirements",
        path: "/forms/indian-compliance",
        icon: Shield,
        priority: "high",
        estimatedTime: "15 mins",
        usage: "daily"
      }
    ]
  },
  operations: {
    name: "Daily Operations",
    icon: Users,
    color: "bg-teal-50 border-teal-200",
    forms: [
      {
        id: "timesheet",
        name: "Staff Timesheet",
        description: "Record staff working hours and attendance",
        path: "/forms/timesheet",
        icon: Clock,
        priority: "high",
        estimatedTime: "5 mins",
        usage: "daily"
      },
      {
        id: "referral",
        name: "Referral Intake",
        description: "Process referrals from hospitals and doctors",
        path: "/forms/referral",
        icon: Users,
        priority: "medium",
        estimatedTime: "10 mins",
        usage: "daily"
      }
    ]
  },
  finance: {
    name: "Finance & Billing",
    icon: DollarSign,
    color: "bg-yellow-50 border-yellow-200",
    forms: [
      {
        id: "invoice",
        name: "Invoice Generation",
        description: "Create and manage client invoices",
        path: "/forms/invoice",
        icon: Receipt,
        priority: "high",
        estimatedTime: "10 mins",
        usage: "monthly"
      }
    ]
  },
  sales: {
    name: "Sales & Marketing",
    icon: TrendingUp,
    color: "bg-orange-50 border-orange-200",
    forms: [
      {
        id: "sales-lead",
        name: "Sales Lead & Opportunity",
        description: "Track and score sales leads and opportunities",
        path: "/forms/sales-lead",
        icon: TrendingUp,
        priority: "high",
        estimatedTime: "10 mins",
        usage: "daily"
      }
    ]
  }
};

// Quick access forms
const quickAccessForms = [
  { ...formCategories.intake.forms[0], category: "Client Intake" },
  { ...formCategories.assessment.forms[0], category: "Clinical Assessment" },
  { ...formCategories.care.forms[0], category: "Care Planning" },
  { ...formCategories.incident.forms[0], category: "Incidents" }
];

// Most used forms (mock data - in production, this would come from analytics)
const mostUsedForms = [
  { name: "Client Registration", count: 342, trend: "+12%" },
  { name: "Geriatric Assessment", count: 287, trend: "+8%" },
  { name: "Staff Timesheet", count: 1420, trend: "+15%" },
  { name: "Invoice Generation", count: 156, trend: "+5%" }
];

export default function FormsHub() {
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  // Filter forms based on search
  const getFilteredForms = () => {
    let allForms: any[] = [];
    
    Object.entries(formCategories).forEach(([key, category]) => {
      if (activeCategory === "all" || activeCategory === key) {
        category.forms.forEach(form => {
          if (!searchTerm || 
              form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              form.description.toLowerCase().includes(searchTerm.toLowerCase())) {
            allForms.push({ ...form, category: category.name, categoryKey: key });
          }
        });
      }
    });
    
    return allForms;
  };

  const filteredForms = getFilteredForms();

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      default: return "outline";
    }
  };

  const getUsageColor = (usage: string) => {
    switch (usage) {
      case "daily": return "bg-green-100 text-green-800";
      case "weekly": return "bg-blue-100 text-blue-800";
      case "monthly": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Forms Hub</h1>
        <p className="text-muted-foreground mt-2">
          Access all system forms for client management, assessments, and operations
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search forms by name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
          data-testid="input-search"
        />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Forms</p>
                <p className="text-2xl font-bold">
                  {Object.values(formCategories).reduce((acc, cat) => acc + cat.forms.length, 0)}
                </p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Categories</p>
                <p className="text-2xl font-bold">{Object.keys(formCategories).length}</p>
              </div>
              <Briefcase className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Submitted Today</p>
                <p className="text-2xl font-bold">48</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Pending Review</p>
                <p className="text-2xl font-bold">12</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500 opacity-50" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Section */}
      {!searchTerm && activeCategory === "all" && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Access</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickAccessForms.map((form) => (
              <Card 
                key={form.id} 
                className="hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setLocation(form.path)}
                data-testid={`card-quick-${form.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-3">
                    <form.icon className="h-8 w-8 text-primary" />
                    <Badge variant={getPriorityColor(form.priority)}>
                      {form.priority}
                    </Badge>
                  </div>
                  <h3 className="font-semibold text-sm mb-1">{form.name}</h3>
                  <p className="text-xs text-muted-foreground mb-3">
                    {form.description}
                  </p>
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">
                      <Clock className="h-3 w-3 inline mr-1" />
                      {form.estimatedTime}
                    </span>
                    <ChevronRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Forms by Category */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle>All Forms</CardTitle>
              <CardDescription>Browse and access forms by category</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeCategory} onValueChange={setActiveCategory}>
                <TabsList className="grid grid-cols-5 w-full mb-6">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="intake">Intake</TabsTrigger>
                  <TabsTrigger value="assessment">Assessment</TabsTrigger>
                  <TabsTrigger value="care">Care</TabsTrigger>
                  <TabsTrigger value="compliance">Compliance</TabsTrigger>
                </TabsList>

                <div className="space-y-4">
                  {activeCategory === "all" ? (
                    // Show all categories
                    Object.entries(formCategories).map(([key, category]) => (
                      <div key={key} className={`border rounded-lg p-4 ${category.color}`}>
                        <div className="flex items-center gap-2 mb-3">
                          <category.icon className="h-5 w-5" />
                          <h3 className="font-semibold">{category.name}</h3>
                          <Badge variant="outline" className="ml-auto">
                            {category.forms.length} forms
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          {category.forms.map((form) => (
                            <Card 
                              key={form.id} 
                              className="hover:shadow-sm transition-shadow cursor-pointer"
                              onClick={() => setLocation(form.path)}
                              data-testid={`card-form-${form.id}`}
                            >
                              <CardContent className="p-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-3">
                                    <form.icon className="h-4 w-4 text-muted-foreground" />
                                    <div>
                                      <p className="font-medium text-sm">{form.name}</p>
                                      <p className="text-xs text-muted-foreground">
                                        {form.description}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Badge className={getUsageColor(form.usage)} variant="secondary">
                                      {form.usage}
                                    </Badge>
                                    <ChevronRight className="h-4 w-4" />
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    // Show filtered forms
                    <div className="space-y-2">
                      {filteredForms.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No forms found matching your criteria
                        </div>
                      ) : (
                        filteredForms.map((form) => (
                          <Card 
                            key={form.id} 
                            className="hover:shadow-sm transition-shadow cursor-pointer"
                            onClick={() => setLocation(form.path)}
                            data-testid={`card-filtered-${form.id}`}
                          >
                            <CardContent className="p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <form.icon className="h-5 w-5 text-primary" />
                                  <div>
                                    <p className="font-medium">{form.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {form.description}
                                    </p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={getPriorityColor(form.priority)}>
                                    {form.priority}
                                  </Badge>
                                  <ChevronRight className="h-4 w-4" />
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Most Used Forms */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Most Used Forms
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {mostUsedForms.map((form, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-sm">{form.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {form.count} submissions
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800" variant="secondary">
                      {form.trend}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <Card>
            <CardHeader>
              <CardTitle>Need Help?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                View Form Guidelines
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Users className="h-4 w-4 mr-2" />
                Contact Support
              </Button>
              <Button 
                className="w-full justify-start" 
                variant="outline"
                onClick={() => setLocation("/forms")}
              >
                <Shield className="h-4 w-4 mr-2" />
                Manage Form Templates
              </Button>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Submissions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 bg-green-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Client Registration</p>
                    <p className="text-xs text-muted-foreground">2 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 bg-blue-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Geriatric Assessment</p>
                    <p className="text-xs text-muted-foreground">15 minutes ago</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-2 w-2 bg-orange-500 rounded-full" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Incident Report</p>
                    <p className="text-xs text-muted-foreground">1 hour ago</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}