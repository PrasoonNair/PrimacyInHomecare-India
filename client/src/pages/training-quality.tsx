import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  GraduationCap, Award, Star, TrendingUp, CheckCircle,
  Video, FileText, Phone, Users, Clock, Calendar,
  Trophy, Target, BookOpen, AlertCircle, Play
} from "lucide-react";
import { format } from "date-fns";

interface TrainingModule {
  id: string;
  title: string;
  category: string;
  duration: string;
  language: string[];
  completionRate: number;
  mandatory: boolean;
  certificateAvailable: boolean;
}

interface StaffTraining {
  staffId: string;
  name: string;
  role: string;
  modulesCompleted: number;
  totalModules: number;
  overallScore: number;
  lastTraining: string;
  nextDue: string;
  certifications: string[];
}

interface QualityMetric {
  metric: string;
  target: number;
  actual: number;
  trend: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
}

export default function TrainingQuality() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("training");
  const [selectedModule, setSelectedModule] = useState<string>("");
  const [showVideoPlayer, setShowVideoPlayer] = useState(false);

  // Mock data
  const [trainingModules] = useState<TrainingModule[]>([
    {
      id: "MOD001",
      title: "Basic Patient Care",
      category: "Core Skills",
      duration: "2 hours",
      language: ["Hindi", "English", "Tamil"],
      completionRate: 92,
      mandatory: true,
      certificateAvailable: true
    },
    {
      id: "MOD002",
      title: "Medication Administration",
      category: "Medical",
      duration: "1.5 hours",
      language: ["Hindi", "English"],
      completionRate: 88,
      mandatory: true,
      certificateAvailable: true
    },
    {
      id: "MOD003",
      title: "Emergency Response",
      category: "Critical Care",
      duration: "3 hours",
      language: ["Hindi", "English", "Kannada"],
      completionRate: 76,
      mandatory: true,
      certificateAvailable: true
    },
    {
      id: "MOD004",
      title: "Infection Control",
      category: "Safety",
      duration: "1 hour",
      language: ["Hindi", "English"],
      completionRate: 95,
      mandatory: true,
      certificateAvailable: false
    },
    {
      id: "MOD005",
      title: "Cultural Sensitivity",
      category: "Soft Skills",
      duration: "45 mins",
      language: ["Hindi", "English", "Regional"],
      completionRate: 82,
      mandatory: false,
      certificateAvailable: false
    }
  ]);

  const [staffTraining] = useState<StaffTraining[]>([
    {
      staffId: "STF001",
      name: "Priya Sharma",
      role: "Senior Nurse",
      modulesCompleted: 12,
      totalModules: 15,
      overallScore: 92,
      lastTraining: "2024-12-01",
      nextDue: "2025-01-15",
      certifications: ["Basic Life Support", "IV Therapy", "Wound Care"]
    },
    {
      staffId: "STF002",
      name: "Rajesh Kumar",
      role: "Caregiver",
      modulesCompleted: 8,
      totalModules: 10,
      overallScore: 85,
      lastTraining: "2024-12-05",
      nextDue: "2025-01-20",
      certifications: ["Patient Care", "First Aid"]
    },
    {
      staffId: "STF003",
      name: "Fatima Khan",
      role: "Physiotherapist",
      modulesCompleted: 10,
      totalModules: 12,
      overallScore: 88,
      lastTraining: "2024-11-28",
      nextDue: "2025-01-10",
      certifications: ["Manual Therapy", "Geriatric Care", "Neuro Rehab"]
    }
  ]);

  const [qualityMetrics] = useState<QualityMetric[]>([
    {
      metric: "Client Satisfaction",
      target: 90,
      actual: 94,
      trend: "up",
      status: "good"
    },
    {
      metric: "Service Compliance",
      target: 95,
      actual: 92,
      trend: "stable",
      status: "warning"
    },
    {
      metric: "Response Time (mins)",
      target: 15,
      actual: 12,
      trend: "up",
      status: "good"
    },
    {
      metric: "Staff Retention (%)",
      target: 85,
      actual: 88,
      trend: "up",
      status: "good"
    },
    {
      metric: "Incident Rate",
      target: 2,
      actual: 3.5,
      trend: "down",
      status: "critical"
    }
  ]);

  const feedbackCategories = [
    { category: "Care Quality", rating: 4.8, responses: 234 },
    { category: "Communication", rating: 4.6, responses: 212 },
    { category: "Punctuality", rating: 4.5, responses: 198 },
    { category: "Professionalism", rating: 4.7, responses: 225 },
    { category: "Value for Money", rating: 4.4, responses: 189 }
  ];

  const certificationPrograms = [
    { name: "Basic Life Support (BLS)", validity: "2 years", cost: "₹2,500", provider: "Red Cross" },
    { name: "Advanced Cardiac Life Support", validity: "2 years", cost: "₹5,000", provider: "AHA" },
    { name: "Infection Control Certification", validity: "1 year", cost: "₹1,500", provider: "WHO" },
    { name: "Geriatric Care Specialist", validity: "3 years", cost: "₹8,000", provider: "IGNOU" },
    { name: "Dementia Care", validity: "2 years", cost: "₹3,500", provider: "Alzheimer's Association" }
  ];

  const startTraining = (moduleId: string) => {
    setSelectedModule(moduleId);
    setShowVideoPlayer(true);
    toast({
      title: "Training Started",
      description: "Training module has been launched"
    });
  };

  const generateCertificate = (staffId: string) => {
    toast({
      title: "Certificate Generated",
      description: "Training certificate has been generated and emailed"
    });
  };

  const scheduleIVRFeedback = () => {
    toast({
      title: "IVR Scheduled",
      description: "Automated feedback calls scheduled for tomorrow 10 AM"
    });
  };

  const initiateQualityAudit = () => {
    toast({
      title: "Audit Initiated",
      description: "Quality audit checklist has been sent to field supervisors"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'default';
      case 'warning': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return '↑';
      case 'down': return '↓';
      case 'stable': return '→';
      default: return '';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            Training & Quality Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Staff development and service quality assurance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={scheduleIVRFeedback}>
            <Phone className="h-4 w-4 mr-2" />
            IVR Feedback
          </Button>
          <Button onClick={initiateQualityAudit}>
            <Target className="h-4 w-4 mr-2" />
            Quality Audit
          </Button>
        </div>
      </div>

      {/* Training & Quality Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Training Modules</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45</div>
            <p className="text-xs text-muted-foreground">Active modules</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">Overall completion</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.6/5</div>
            <p className="text-xs text-muted-foreground">Client rating</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Certified Staff</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-muted-foreground">With certificates</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Audits Done</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Training Alert */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Training Due</AlertTitle>
        <AlertDescription>
          15 staff members have mandatory training due in the next 7 days. Emergency Response module expires for 8 staff members.
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="training">Training Modules</TabsTrigger>
          <TabsTrigger value="progress">Staff Progress</TabsTrigger>
          <TabsTrigger value="certifications">Certifications</TabsTrigger>
          <TabsTrigger value="quality">Quality Metrics</TabsTrigger>
          <TabsTrigger value="feedback">Feedback</TabsTrigger>
          <TabsTrigger value="audits">Audits</TabsTrigger>
        </TabsList>

        <TabsContent value="training" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Training Modules</CardTitle>
              <CardDescription>
                Comprehensive training programs in multiple languages
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Module</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Languages</TableHead>
                    <TableHead>Completion</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {trainingModules.map((module) => (
                    <TableRow key={module.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {module.certificateAvailable && <Award className="h-4 w-4 text-yellow-500" />}
                          {module.title}
                        </div>
                      </TableCell>
                      <TableCell>{module.category}</TableCell>
                      <TableCell>{module.duration}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {module.language.map((lang) => (
                            <Badge key={lang} variant="outline" className="text-xs">
                              {lang}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={module.completionRate} className="w-16" />
                          <span className="text-sm">{module.completionRate}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={module.mandatory ? "destructive" : "secondary"}>
                          {module.mandatory ? "Mandatory" : "Optional"}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm"
                          onClick={() => startTraining(module.id)}
                        >
                          <Play className="h-4 w-4 mr-1" />
                          Start
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Video Player Mock */}
              {showVideoPlayer && (
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="text-base">Training Video Player</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="aspect-video bg-gray-100 rounded-lg flex items-center justify-center">
                      <Video className="h-16 w-16 text-gray-400" />
                    </div>
                    <div className="mt-4 space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>45%</span>
                      </div>
                      <Progress value={45} />
                      <div className="flex gap-2">
                        <Button size="sm">Pause</Button>
                        <Button size="sm" variant="outline">Take Quiz</Button>
                        <Button size="sm" variant="outline" onClick={() => setShowVideoPlayer(false)}>
                          Close
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Staff Training Progress</CardTitle>
              <CardDescription>
                Track individual training completion and performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Progress</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Last Training</TableHead>
                    <TableHead>Next Due</TableHead>
                    <TableHead>Certifications</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staffTraining.map((staff) => (
                    <TableRow key={staff.staffId}>
                      <TableCell className="font-medium">{staff.name}</TableCell>
                      <TableCell>{staff.role}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress 
                            value={(staff.modulesCompleted / staff.totalModules) * 100} 
                            className="w-16" 
                          />
                          <span className="text-sm">
                            {staff.modulesCompleted}/{staff.totalModules}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <span className="font-medium">{staff.overallScore}%</span>
                          {staff.overallScore >= 90 && <Trophy className="h-4 w-4 text-yellow-500" />}
                        </div>
                      </TableCell>
                      <TableCell>{format(new Date(staff.lastTraining), "dd MMM")}</TableCell>
                      <TableCell>
                        <Badge variant={
                          new Date(staff.nextDue) < new Date('2025-01-15') ? "destructive" : "outline"
                        }>
                          {format(new Date(staff.nextDue), "dd MMM")}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {staff.certifications.slice(0, 2).map((cert) => (
                            <Badge key={cert} variant="secondary" className="text-xs">
                              {cert.split(' ').map(w => w[0]).join('')}
                            </Badge>
                          ))}
                          {staff.certifications.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{staff.certifications.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => generateCertificate(staff.staffId)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="certifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Certification Programs</CardTitle>
              <CardDescription>
                Professional certifications for healthcare staff
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {certificationPrograms.map((program) => (
                  <Card key={program.name}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base">{program.name}</CardTitle>
                        <Award className="h-5 w-5 text-yellow-500" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Provider:</span>
                          <span className="font-medium">{program.provider}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Validity:</span>
                          <span className="font-medium">{program.validity}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Cost:</span>
                          <span className="font-medium">{program.cost}</span>
                        </div>
                        <Button size="sm" className="w-full mt-3">
                          Enroll Staff
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Certification Stats */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Certification Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Certifications Issued</span>
                      <span className="font-bold">342</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Expiring This Month</span>
                      <Badge variant="destructive">12</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Renewal Rate</span>
                      <span className="font-bold">94%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quality Metrics Dashboard</CardTitle>
              <CardDescription>
                Key performance indicators for service quality
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {qualityMetrics.map((metric) => (
                  <Card key={metric.metric}>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-base">{metric.metric}</CardTitle>
                        <Badge variant={getStatusColor(metric.status)}>
                          {metric.status}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-2xl font-bold">
                          <span>{metric.actual}{metric.metric.includes('%') ? '%' : ''}</span>
                          <span className={`text-sm ${
                            metric.trend === 'up' ? 'text-green-500' : 
                            metric.trend === 'down' ? 'text-red-500' : 
                            'text-gray-500'
                          }`}>
                            {getTrendIcon(metric.trend)}
                          </span>
                        </div>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>Target</span>
                            <span>{metric.target}{metric.metric.includes('%') ? '%' : ''}</span>
                          </div>
                          <Progress 
                            value={Math.min((metric.actual / metric.target) * 100, 100)} 
                            className="h-2"
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Quality Improvement Actions */}
              <Alert className="mt-4">
                <TrendingUp className="h-4 w-4" />
                <AlertTitle>Quality Improvement Plan</AlertTitle>
                <AlertDescription>
                  Based on current metrics, focus on reducing incident rate through enhanced safety training 
                  and improving service compliance with additional supervision rounds.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="feedback" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Client Feedback Analysis</CardTitle>
              <CardDescription>
                Feedback collected via IVR, SMS, and app
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Feedback Categories</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {feedbackCategories.map((category) => (
                        <div key={category.category} className="flex items-center justify-between">
                          <span className="text-sm">{category.category}</span>
                          <div className="flex items-center gap-2">
                            <div className="flex">
                              {[...Array(5)].map((_, i) => (
                                <Star 
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < Math.floor(category.rating) 
                                      ? 'text-yellow-500 fill-yellow-500' 
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="text-sm font-medium">{category.rating}</span>
                            <span className="text-xs text-muted-foreground">
                              ({category.responses})
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">IVR Feedback System</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="p-3 bg-muted rounded">
                        <p className="text-sm font-medium mb-2">Sample IVR Script (Hindi):</p>
                        <p className="text-xs text-muted-foreground">
                          "नमस्ते, प्राइमेसी केयर से। क्या आप हमारी सेवा से संतुष्ट हैं? 
                          संतुष्ट के लिए 1 दबाएं, असंतुष्ट के लिए 2 दबाएं।"
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Calls Made Today</span>
                          <span className="font-medium">145</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Response Rate</span>
                          <span className="font-medium">68%</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Average Rating</span>
                          <span className="font-medium">4.2/5</span>
                        </div>
                      </div>
                      <Button 
                        className="w-full" 
                        size="sm"
                        onClick={scheduleIVRFeedback}
                      >
                        <Phone className="h-4 w-4 mr-2" />
                        Schedule IVR Calls
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Recent Feedback */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Recent Feedback</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-sm">Mrs. Lakshmi Reddy</p>
                          <p className="text-xs text-muted-foreground">via IVR - 2 hours ago</p>
                        </div>
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm">
                        "बहुत अच्छी सेवा। नर्स समय पर आती है और बहुत ध्यान से देखभाल करती है।"
                      </p>
                    </div>
                    <div className="p-3 border rounded">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-medium text-sm">Mr. Ahmed Khan</p>
                          <p className="text-xs text-muted-foreground">via SMS - 5 hours ago</p>
                        </div>
                        <div className="flex">
                          {[...Array(4)].map((_, i) => (
                            <Star key={i} className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm">
                        "Good service but sometimes the caregiver arrives late. Please improve punctuality."
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quality Audits</CardTitle>
              <CardDescription>
                Regular quality checks and compliance audits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Audit Schedule */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Upcoming Audits</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Date</TableHead>
                          <TableHead>Type</TableHead>
                          <TableHead>Location</TableHead>
                          <TableHead>Auditor</TableHead>
                          <TableHead>Status</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        <TableRow>
                          <TableCell>15 Dec 2024</TableCell>
                          <TableCell>Service Quality</TableCell>
                          <TableCell>Koramangala Branch</TableCell>
                          <TableCell>Quality Team</TableCell>
                          <TableCell>
                            <Badge variant="secondary">Scheduled</Badge>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>18 Dec 2024</TableCell>
                          <TableCell>Safety Compliance</TableCell>
                          <TableCell>Indiranagar Branch</TableCell>
                          <TableCell>External Auditor</TableCell>
                          <TableCell>
                            <Badge variant="secondary">Scheduled</Badge>
                          </TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>10 Dec 2024</TableCell>
                          <TableCell>Clinical Standards</TableCell>
                          <TableCell>Whitefield Branch</TableCell>
                          <TableCell>Dr. Sharma</TableCell>
                          <TableCell>
                            <Badge variant="default">Completed</Badge>
                          </TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>

                {/* Audit Checklist */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Quality Audit Checklist</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {[
                        "Staff punctuality and attendance",
                        "Proper use of PPE",
                        "Medication administration accuracy",
                        "Documentation completeness",
                        "Client communication effectiveness",
                        "Emergency preparedness",
                        "Equipment maintenance",
                        "Infection control practices"
                      ].map((item) => (
                        <div key={item} className="flex items-center space-x-2">
                          <Checkbox />
                          <label className="text-sm">{item}</label>
                        </div>
                      ))}
                    </div>
                    <Button className="w-full mt-4" onClick={initiateQualityAudit}>
                      Start Audit
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}