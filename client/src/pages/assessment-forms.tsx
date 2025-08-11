import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ClipboardList, Plus, Calendar, BarChart3, Settings, Users, FileText, TrendingUp, Clock, AlertCircle } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { LanguageSelector } from "@/components/common/language-selector";
import { useLanguage } from "@/contexts/LanguageContext";

// Import Assessment Forms components
import { InitialAssessmentForms } from "@/components/assessment-forms/InitialAssessmentForms";
import { PeriodicReassessmentForms } from "@/components/assessment-forms/PeriodicReassessmentForms";
import { CustomFormBuilder } from "@/components/assessment-forms/CustomFormBuilder";
import { AssessmentScoringSystem } from "@/components/assessment-forms/AssessmentScoringSystem";
import { AssessmentHistoryTracking } from "@/components/assessment-forms/AssessmentHistoryTracking";

export default function AssessmentFormsPage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState("initial-assessment");

  const userRole = user?.role || 'client';
  
  // Role-based access control
  const canCreateAssessments = ['implementor', 'care_team_member', 'administrator', 'general_manager'].includes(userRole);
  const canManageTemplates = ['administrator', 'general_manager', 'implementor'].includes(userRole);
  const canViewAnalytics = ['administrator', 'general_manager', 'implementor'].includes(userRole);

  // Assessment Forms statistics
  const assessmentStats = {
    totalForms: 247,
    completedToday: 18,
    pendingReviews: 12,
    averageScore: 78.5,
    overdueAssessments: 5,
    scheduledThisWeek: 43
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <ClipboardList className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {t('Assessment Forms')}
                </h1>
                <p className="text-gray-600 dark:text-gray-300">
                  {t('Comprehensive assessment management system for India')}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <LanguageSelector />
            {canCreateAssessments && (
              <Button className="flex items-center gap-2" data-testid="button-create-assessment">
                <Plus className="w-4 h-4" />
                {t('New Assessment')}
              </Button>
            )}
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <Card className="border-l-4 border-l-blue-500" data-testid="card-total-forms">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{t('Total Forms')}</p>
                  <p className="text-2xl font-bold text-blue-600" data-testid="text-total-forms">{assessmentStats.totalForms}</p>
                </div>
                <FileText className="w-8 h-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-green-500" data-testid="card-completed-today">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{t('Completed Today')}</p>
                  <p className="text-2xl font-bold text-green-600" data-testid="text-completed-today">{assessmentStats.completedToday}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-yellow-500" data-testid="card-pending-reviews">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{t('Pending Reviews')}</p>
                  <p className="text-2xl font-bold text-yellow-600" data-testid="text-pending-reviews">{assessmentStats.pendingReviews}</p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-purple-500" data-testid="card-average-score">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{t('Average Score')}</p>
                  <p className="text-2xl font-bold text-purple-600" data-testid="text-average-score">{assessmentStats.averageScore}%</p>
                </div>
                <BarChart3 className="w-8 h-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-red-500" data-testid="card-overdue-assessments">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{t('Overdue')}</p>
                  <p className="text-2xl font-bold text-red-600" data-testid="text-overdue-assessments">{assessmentStats.overdueAssessments}</p>
                </div>
                <AlertCircle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-indigo-500" data-testid="card-scheduled-week">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{t('Scheduled This Week')}</p>
                  <p className="text-2xl font-bold text-indigo-600" data-testid="text-scheduled-week">{assessmentStats.scheduledThisWeek}</p>
                </div>
                <Calendar className="w-8 h-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content with Tabs */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="border-b bg-white/50 dark:bg-gray-800/50">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <ClipboardList className="w-5 h-5" />
                  {t('Assessment Forms Management')}
                </CardTitle>
                <CardDescription>
                  {t('Manage assessment forms, templates, scoring, and track patient progress across India')}
                </CardDescription>
              </div>
              <Badge variant="secondary" className="ml-2" data-testid="badge-user-role">
                {t(userRole.charAt(0).toUpperCase() + userRole.slice(1).replace('_', ' '))}
              </Badge>
            </div>
          </CardHeader>

          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="border-b bg-gray-50/50 dark:bg-gray-800/50">
                <TabsList className="grid w-full grid-cols-5 h-auto p-1 bg-transparent">
                  <TabsTrigger 
                    value="initial-assessment" 
                    className="flex flex-col items-center gap-1 p-3 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700"
                    data-testid="tab-initial-assessment"
                  >
                    <Users className="w-4 h-4" />
                    <span className="text-xs">{t('Initial Assessment')}</span>
                  </TabsTrigger>
                  
                  <TabsTrigger 
                    value="periodic-reassessment" 
                    className="flex flex-col items-center gap-1 p-3 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700"
                    data-testid="tab-periodic-reassessment"
                  >
                    <Calendar className="w-4 h-4" />
                    <span className="text-xs">{t('Periodic Reassessment')}</span>
                  </TabsTrigger>
                  
                  <TabsTrigger 
                    value="form-builder" 
                    className="flex flex-col items-center gap-1 p-3 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700"
                    disabled={!canManageTemplates}
                    data-testid="tab-form-builder"
                  >
                    <Settings className="w-4 h-4" />
                    <span className="text-xs">{t('Form Builder')}</span>
                  </TabsTrigger>
                  
                  <TabsTrigger 
                    value="scoring-system" 
                    className="flex flex-col items-center gap-1 p-3 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700"
                    data-testid="tab-scoring-system"
                  >
                    <BarChart3 className="w-4 h-4" />
                    <span className="text-xs">{t('Scoring System')}</span>
                  </TabsTrigger>
                  
                  <TabsTrigger 
                    value="history-tracking" 
                    className="flex flex-col items-center gap-1 p-3 data-[state=active]:bg-white dark:data-[state=active]:bg-gray-700"
                    data-testid="tab-history-tracking"
                  >
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-xs">{t('History Tracking')}</span>
                  </TabsTrigger>
                </TabsList>
              </div>

              <ScrollArea className="h-[calc(100vh-400px)]">
                <div className="p-6">
                  <TabsContent value="initial-assessment" className="mt-0">
                    <InitialAssessmentForms />
                  </TabsContent>

                  <TabsContent value="periodic-reassessment" className="mt-0">
                    <PeriodicReassessmentForms />
                  </TabsContent>

                  <TabsContent value="form-builder" className="mt-0">
                    <CustomFormBuilder />
                  </TabsContent>

                  <TabsContent value="scoring-system" className="mt-0">
                    <AssessmentScoringSystem />
                  </TabsContent>

                  <TabsContent value="history-tracking" className="mt-0">
                    <AssessmentHistoryTracking />
                  </TabsContent>
                </div>
              </ScrollArea>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}