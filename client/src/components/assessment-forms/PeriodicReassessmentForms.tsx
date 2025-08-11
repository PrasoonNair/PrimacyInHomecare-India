import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Calendar as CalendarIcon, Plus, RefreshCw, TrendingUp, AlertCircle, Clock, CheckCircle, User, MapPin } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

export function PeriodicReassessmentForms() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<string | null>(null);

  // Mock data for demonstration
  const scheduledReassessments = [
    {
      id: "reasses-001",
      clientName: "Mrs. Kamala Sharma",
      clientId: "client-001",
      lastAssessment: "2025-01-11",
      nextDue: "2025-02-11",
      frequency: "monthly",
      status: "scheduled",
      location: "Mumbai, Maharashtra",
      assessmentType: "Comprehensive Review",
      changes: ["Improved mobility", "Stable medication"],
      riskLevel: "low"
    },
    {
      id: "reasses-002",
      clientName: "Mr. Rajesh Kumar",
      clientId: "client-002",
      lastAssessment: "2025-01-05",
      nextDue: "2025-01-12",
      frequency: "weekly",
      status: "overdue",
      location: "Delhi",
      assessmentType: "High-Risk Monitoring",
      changes: ["Cognitive decline noted", "Medication adjustment needed"],
      riskLevel: "high"
    },
    {
      id: "reasses-003",
      clientName: "Mrs. Lakshmi Iyer",
      clientId: "client-003",
      lastAssessment: "2024-12-15",
      nextDue: "2025-01-15",
      frequency: "monthly",
      status: "due_soon",
      location: "Bangalore, Karnataka",
      assessmentType: "Standard Review",
      changes: ["Family support increased", "Good progress on goals"],
      riskLevel: "moderate"
    }
  ];

  const reassessmentTemplates = [
    {
      id: "monthly-review",
      name: "Monthly Progress Review",
      description: "Standard monthly assessment to track progress and adjust care plans",
      frequency: "monthly",
      duration: "30-45 minutes",
      sections: ["Physical Health", "Medication Review", "Goal Progress", "Family Feedback"]
    },
    {
      id: "quarterly-comprehensive",
      name: "Quarterly Comprehensive Review",
      description: "In-depth quarterly assessment covering all aspects of care",
      frequency: "quarterly",
      duration: "60-90 minutes",
      sections: ["Complete Health Assessment", "Care Plan Review", "Risk Assessment", "Quality of Life"]
    },
    {
      id: "high-risk-weekly",
      name: "High-Risk Weekly Check",
      description: "Weekly monitoring for high-risk clients requiring frequent assessment",
      frequency: "weekly",
      duration: "20-30 minutes",
      sections: ["Immediate Concerns", "Medication Safety", "Support System", "Emergency Planning"]
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('Periodic Reassessment Forms')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {t('Schedule and manage ongoing assessments to track client progress')}
          </p>
        </div>
        
        <Dialog open={isScheduleOpen} onOpenChange={setIsScheduleOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" data-testid="button-schedule-reassessment">
              <Plus className="w-4 h-4" />
              {t('Schedule Reassessment')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{t('Schedule New Reassessment')}</DialogTitle>
              <DialogDescription>
                {t('Set up periodic reassessment for client monitoring')}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div>
                <Label>{t('Client')}</Label>
                <Select>
                  <SelectTrigger data-testid="select-client">
                    <SelectValue placeholder="Select client" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="client-001">Mrs. Kamala Sharma</SelectItem>
                    <SelectItem value="client-002">Mr. Rajesh Kumar</SelectItem>
                    <SelectItem value="client-003">Mrs. Lakshmi Iyer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>{t('Assessment Template')}</Label>
                <Select>
                  <SelectTrigger data-testid="select-template">
                    <SelectValue placeholder="Select template" />
                  </SelectTrigger>
                  <SelectContent>
                    {reassessmentTemplates.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>{t('Frequency')}</Label>
                <Select>
                  <SelectTrigger data-testid="select-frequency">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="quarterly">Quarterly</SelectItem>
                    <SelectItem value="annually">Annually</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsScheduleOpen(false)}
                  data-testid="button-cancel"
                >
                  {t('Cancel')}
                </Button>
                <Button data-testid="button-schedule">
                  {t('Schedule')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Reassessment Templates */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {reassessmentTemplates.map((template) => (
          <Card 
            key={template.id} 
            className="cursor-pointer transition-all hover:shadow-lg"
            data-testid={`card-template-${template.id}`}
          >
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg">
                  <RefreshCw className="w-5 h-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-lg" data-testid={`text-template-name-${template.id}`}>
                    {t(template.name)}
                  </CardTitle>
                  <Badge variant="secondary" className="text-xs">
                    {t(template.frequency)}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-3" data-testid={`text-template-description-${template.id}`}>
                {t(template.description)}
              </CardDescription>
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span data-testid={`text-template-duration-${template.id}`}>{template.duration}</span>
                </div>
                <div>
                  <span className="font-medium">Sections:</span>
                  <div className="mt-1 space-y-1">
                    {template.sections.map((section, index) => (
                      <div key={index} className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded">
                        {t(section)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Scheduled Reassessments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CalendarIcon className="w-5 h-5" />
            {t('Scheduled Reassessments')}
          </CardTitle>
          <CardDescription>
            {t('Manage and track upcoming periodic assessments')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-3">
              {scheduledReassessments.map((reassessment) => (
                <Card 
                  key={reassessment.id} 
                  className={`border-l-4 ${
                    reassessment.status === 'overdue' ? 'border-l-red-500' :
                    reassessment.status === 'due_soon' ? 'border-l-yellow-500' :
                    'border-l-green-500'
                  }`}
                  data-testid={`card-reassessment-${reassessment.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <h4 className="font-semibold text-gray-900 dark:text-white" data-testid={`text-client-name-${reassessment.id}`}>
                          {reassessment.clientName}
                        </h4>
                        <Badge 
                          variant={
                            reassessment.status === 'overdue' ? 'destructive' :
                            reassessment.status === 'due_soon' ? 'default' :
                            'secondary'
                          }
                          data-testid={`badge-status-${reassessment.id}`}
                        >
                          {t(reassessment.status)}
                        </Badge>
                        <Badge 
                          variant="outline"
                          className={
                            reassessment.riskLevel === 'high' ? 'border-red-500 text-red-700' :
                            reassessment.riskLevel === 'moderate' ? 'border-yellow-500 text-yellow-700' :
                            'border-green-500 text-green-700'
                          }
                          data-testid={`badge-risk-${reassessment.id}`}
                        >
                          {t(reassessment.riskLevel)} risk
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" data-testid={`button-conduct-${reassessment.id}`}>
                          <RefreshCw className="w-4 h-4" />
                        </Button>
                        {reassessment.status === 'overdue' && (
                          <AlertCircle className="w-5 h-5 text-red-500" />
                        )}
                        {reassessment.status === 'scheduled' && (
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        )}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600 dark:text-gray-400 mb-3">
                      <div className="flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        <span data-testid={`text-last-assessment-${reassessment.id}`}>Last: {reassessment.lastAssessment}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span data-testid={`text-next-due-${reassessment.id}`}>Due: {reassessment.nextDue}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <RefreshCw className="w-4 h-4" />
                        <span data-testid={`text-frequency-${reassessment.id}`}>{reassessment.frequency}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        <span data-testid={`text-location-${reassessment.id}`}>{reassessment.location}</span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Assessment Type:</span>
                        <span className="ml-2 text-sm text-gray-600 dark:text-gray-400" data-testid={`text-assessment-type-${reassessment.id}`}>
                          {reassessment.assessmentType}
                        </span>
                      </div>
                      
                      <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Recent Changes:</span>
                        <div className="mt-1 space-y-1">
                          {reassessment.changes.map((change, index) => (
                            <div 
                              key={index} 
                              className="text-xs bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded"
                              data-testid={`text-change-${reassessment.id}-${index}`}
                            >
                              {change}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}