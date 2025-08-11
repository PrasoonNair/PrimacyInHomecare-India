import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DateRange } from "react-day-picker";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";
import { CalendarIcon, History, TrendingUp, Download, Filter, Search, FileText, User, AlertTriangle, CheckCircle } from "lucide-react";
import { format } from "date-fns";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

export function AssessmentHistoryTracking() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [selectedClient, setSelectedClient] = useState<string>("");
  const [selectedAssessmentType, setSelectedAssessmentType] = useState<string>("");

  // Mock assessment history data for demonstration
  const assessmentHistory = [
    {
      id: "hist-001",
      clientId: "client-001",
      clientName: "Mrs. Kamala Sharma",
      assessmentType: "Barthel Index",
      score: 85,
      maxScore: 100,
      date: "2025-01-11",
      assessor: "Dr. Priya Patel",
      status: "completed",
      changes: [
        { area: "Mobility", previous: 12, current: 15, change: "+3" },
        { area: "Self-care", previous: 18, current: 18, change: "0" },
        { area: "Transfers", previous: 12, current: 15, change: "+3" }
      ],
      notes: "Significant improvement in mobility after physiotherapy sessions",
      riskFactors: ["Fall risk reduced", "Medication compliance good"],
      nextAssessment: "2025-02-11"
    },
    {
      id: "hist-002",
      clientId: "client-001",
      clientName: "Mrs. Kamala Sharma",
      assessmentType: "Barthel Index",
      score: 75,
      maxScore: 100,
      date: "2024-12-11",
      assessor: "Dr. Priya Patel",
      status: "completed",
      changes: [
        { area: "Mobility", previous: 10, current: 12, change: "+2" },
        { area: "Self-care", previous: 16, current: 18, change: "+2" },
        { area: "Transfers", previous: 10, current: 12, change: "+2" }
      ],
      notes: "Gradual improvement noted, continue current care plan",
      riskFactors: ["Fall risk moderate", "Needs mobility assistance"],
      nextAssessment: "2025-01-11"
    },
    {
      id: "hist-003",
      clientId: "client-002",
      clientName: "Mr. Rajesh Kumar",
      assessmentType: "MMSE (Hindi)",
      score: 22,
      maxScore: 30,
      date: "2025-01-10",
      assessor: "Dr. Amit Verma",
      status: "completed",
      changes: [
        { area: "Orientation", previous: 8, current: 7, change: "-1" },
        { area: "Memory", previous: 6, current: 6, change: "0" },
        { area: "Language", previous: 8, current: 9, change: "+1" }
      ],
      notes: "Mild cognitive decline in orientation, memory stable",
      riskFactors: ["Cognitive decline", "Requires supervision"],
      nextAssessment: "2025-04-10"
    }
  ];

  // Mock trend data for charts
  const trendData = [
    { date: "2024-10-11", score: 65, assessment: "Barthel Index" },
    { date: "2024-11-11", score: 70, assessment: "Barthel Index" },
    { date: "2024-12-11", score: 75, assessment: "Barthel Index" },
    { date: "2025-01-11", score: 85, assessment: "Barthel Index" }
  ];

  const assessmentFrequencyData = [
    { month: "Oct 2024", count: 12, type: "Initial" },
    { month: "Nov 2024", count: 18, type: "Follow-up" },
    { month: "Dec 2024", count: 15, type: "Initial" },
    { month: "Jan 2025", count: 22, type: "Follow-up" }
  ];

  const clients = [
    { id: "client-001", name: "Mrs. Kamala Sharma" },
    { id: "client-002", name: "Mr. Rajesh Kumar" },
    { id: "client-003", name: "Mrs. Lakshmi Iyer" }
  ];

  const assessmentTypes = [
    "Barthel Index",
    "MMSE (Hindi)",
    "Geriatric Depression Scale",
    "Risk Assessment",
    "Needs Assessment"
  ];

  const filteredHistory = assessmentHistory.filter(item => {
    const clientMatch = !selectedClient || item.clientId === selectedClient;
    const typeMatch = !selectedAssessmentType || item.assessmentType === selectedAssessmentType;
    return clientMatch && typeMatch;
  });

  return (
    <div className="space-y-6">
      {/* Header and Filters */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {t('Assessment History Tracking')}
            </h2>
            <p className="text-gray-600 dark:text-gray-300">
              {t('Track progress and analyze assessment trends over time')}
            </p>
          </div>
          
          <Button className="flex items-center gap-2" data-testid="button-export-history">
            <Download className="w-4 h-4" />
            {t('Export History')}
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="w-5 h-5" />
              {t('Filter Assessment History')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label>{t('Client')}</Label>
                <Select value={selectedClient} onValueChange={setSelectedClient}>
                  <SelectTrigger data-testid="select-client-filter">
                    <SelectValue placeholder="All clients" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All clients</SelectItem>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>{t('Assessment Type')}</Label>
                <Select value={selectedAssessmentType} onValueChange={setSelectedAssessmentType}>
                  <SelectTrigger data-testid="select-assessment-type-filter">
                    <SelectValue placeholder="All types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All types</SelectItem>
                    {assessmentTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              
              <div>
                <Label>{t('Date Range')}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-date-range"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange?.from ? (
                        dateRange.to ? (
                          <>
                            {format(dateRange.from, "LLL dd, y")} -{" "}
                            {format(dateRange.to, "LLL dd, y")}
                          </>
                        ) : (
                          format(dateRange.from, "LLL dd, y")
                        )
                      ) : (
                        <span>Pick a date range</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      initialFocus
                      mode="range"
                      defaultMonth={dateRange?.from}
                      selected={dateRange}
                      onSelect={setDateRange}
                      numberOfMonths={2}
                    />
                  </PopoverContent>
                </Popover>
              </div>
              
              <div className="flex items-end">
                <Button className="w-full" data-testid="button-apply-filters">
                  <Search className="w-4 h-4 mr-2" />
                  {t('Apply Filters')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Trend Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              {t('Score Trends')}
            </CardTitle>
            <CardDescription>
              {t('Track assessment score changes over time')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(value) => format(new Date(value), "MMM dd")}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(value) => format(new Date(value), "MMM dd, yyyy")}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#8884d8" 
                    strokeWidth={2}
                    dot={{ fill: "#8884d8" }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart className="w-5 h-5" />
              {t('Assessment Frequency')}
            </CardTitle>
            <CardDescription>
              {t('Number of assessments conducted monthly')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={assessmentFrequencyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#82ca9d" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Assessment History List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5" />
            {t('Assessment History')}
          </CardTitle>
          <CardDescription>
            {t('Detailed history of all assessments with progress tracking')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[500px]">
            <div className="space-y-4">
              {filteredHistory.map((assessment) => (
                <Card 
                  key={assessment.id} 
                  className="border-l-4 border-l-blue-500"
                  data-testid={`card-history-${assessment.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <h4 className="font-semibold text-gray-900 dark:text-white" data-testid={`text-client-name-${assessment.id}`}>
                            {assessment.clientName}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-assessment-type-${assessment.id}`}>
                            {assessment.assessmentType}
                          </p>
                        </div>
                        <Badge variant="outline" data-testid={`badge-status-${assessment.id}`}>
                          {t(assessment.status)}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-gray-900 dark:text-white" data-testid={`text-score-${assessment.id}`}>
                          {assessment.score}/{assessment.maxScore}
                        </div>
                        <div className="text-sm text-gray-500" data-testid={`text-date-${assessment.id}`}>
                          {assessment.date}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <h5 className="font-medium text-gray-700 dark:text-gray-300 mb-2">
                          {t('Score Changes:')}
                        </h5>
                        <div className="space-y-1">
                          {assessment.changes.map((change, index) => (
                            <div 
                              key={index} 
                              className="flex items-center justify-between text-sm"
                              data-testid={`change-${assessment.id}-${index}`}
                            >
                              <span>{t(change.area)}:</span>
                              <span className="flex items-center gap-2">
                                <span>{change.previous} → {change.current}</span>
                                <Badge 
                                  variant={
                                    change.change.startsWith('+') ? 'default' :
                                    change.change.startsWith('-') ? 'destructive' :
                                    'secondary'
                                  }
                                  className="text-xs"
                                >
                                  {change.change}
                                </Badge>
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="font-medium text-gray-700 dark:text-gray-300 mb-2">
                          {t('Risk Factors:')}
                        </h5>
                        <div className="space-y-1">
                          {assessment.riskFactors.map((risk, index) => (
                            <div 
                              key={index} 
                              className="text-sm bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-300 px-2 py-1 rounded"
                              data-testid={`risk-${assessment.id}-${index}`}
                            >
                              {risk}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{t('Notes:')}</span>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1" data-testid={`text-notes-${assessment.id}`}>
                          {assessment.notes}
                        </p>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">{t('Assessor:')}</span>
                          <span className="ml-2 font-medium" data-testid={`text-assessor-${assessment.id}`}>
                            {assessment.assessor}
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">{t('Next Assessment:')}</span>
                          <span className="ml-2 font-medium" data-testid={`text-next-assessment-${assessment.id}`}>
                            {assessment.nextAssessment}
                          </span>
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