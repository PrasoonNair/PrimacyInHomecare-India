import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Heart,
  Shield,
  Clock,
  Calendar,
  Users,
  Phone,
  Star,
  IndianRupee,
  Activity,
  AlertTriangle,
  CheckCircle,
  MessageSquare,
  FileText,
  Zap,
  Target,
  TrendingUp,
  UserCheck,
  Package
} from "lucide-react";

// Family Care Overview Widget
export function FamilyCareOverviewWidget() {
  const { data: careData, isLoading } = useQuery({
    queryKey: ['/api/family/care-overview'],
    queryFn: async () => {
      const res = await fetch('/api/family/care-overview', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch care overview');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const memberName = careData?.memberName || 'Family Member';
  const currentPackage = careData?.package || 'Silver Care';
  const nextVisit = careData?.nextVisit || '2 days';
  const satisfactionScore = careData?.satisfaction || 4.9;

  return (
    <Card data-testid="widget-family-care-overview" className="bg-gradient-to-br from-blue-50 to-indigo-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Heart className="h-4 w-4 mr-2 text-red-500" />
          {memberName}'s Care Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Current Package</p>
              <p className="text-lg font-bold text-blue-600">{currentPackage}</p>
            </div>
            <Badge variant="outline" className="bg-white">Active</Badge>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Next Visit</p>
              <p className="text-sm font-medium">In {nextVisit}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Care Rating</p>
              <div className="flex items-center">
                <p className="text-sm font-medium">{satisfactionScore}</p>
                <Star className="h-3 w-3 text-yellow-500 ml-1" />
              </div>
            </div>
          </div>

          <Button size="sm" className="w-full" data-testid="button-view-care-plan">
            <FileText className="h-4 w-4 mr-2" />
            View Care Plan
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Family Health Metrics Widget
export function FamilyHealthMetricsWidget() {
  const { data: health, isLoading } = useQuery({
    queryKey: ['/api/family/health-metrics'],
    queryFn: async () => {
      const res = await fetch('/api/family/health-metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch health metrics');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const healthScore = health?.overallScore || 85;
  const improvementTrend = health?.trend || 'improving';
  const keyMetrics = health?.metrics || [];
  const lastUpdate = health?.lastUpdate || '2 hours ago';

  return (
    <Card data-testid="widget-family-health-metrics">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Activity className="h-4 w-4 mr-2" />
          Health Progress
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{healthScore}%</p>
            <p className="text-xs text-muted-foreground">Overall Health Score</p>
            <div className="flex items-center justify-center mt-1">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              <span className="text-xs text-green-600 capitalize">{improvementTrend}</span>
            </div>
          </div>

          <Progress value={healthScore} className="h-2" />

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Vital Signs</span>
              <span className="text-green-600">Stable</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>Medication Adherence</span>
              <span className="text-green-600">95%</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>Physical Therapy</span>
              <span className="text-blue-600">On Track</span>
            </div>
          </div>

          <p className="text-xs text-muted-foreground">Last updated: {lastUpdate}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// Family Care Team Widget
export function FamilyCareTeamWidget() {
  const { data: team, isLoading } = useQuery({
    queryKey: ['/api/family/care-team'],
    queryFn: async () => {
      const res = await fetch('/api/family/care-team', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch care team');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const primaryCarer = team?.primaryCarer || 'Priya Sharma';
  const nurse = team?.nurse || 'Dr. Anita Verma';
  const coordinator = team?.coordinator || 'Rajesh Kumar';
  const teamRating = team?.rating || 4.8;

  return (
    <Card data-testid="widget-family-care-team">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Users className="h-4 w-4 mr-2" />
          Your Care Team
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Primary Carer</p>
              <p className="text-xs text-muted-foreground">{primaryCarer}</p>
            </div>
            <Button size="sm" variant="outline" data-testid="button-contact-carer">
              <Phone className="h-3 w-3" />
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Nurse</p>
              <p className="text-xs text-muted-foreground">{nurse}</p>
            </div>
            <Button size="sm" variant="outline" data-testid="button-contact-nurse">
              <MessageSquare className="h-3 w-3" />
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Coordinator</p>
              <p className="text-xs text-muted-foreground">{coordinator}</p>
            </div>
            <Button size="sm" variant="outline" data-testid="button-contact-coordinator">
              <Phone className="h-3 w-3" />
            </Button>
          </div>

          <div className="pt-2 border-t">
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">Team Rating</span>
              <div className="flex items-center">
                <span className="text-sm font-medium">{teamRating}</span>
                <Star className="h-3 w-3 text-yellow-500 ml-1" />
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Family Financial Overview Widget
export function FamilyFinancialWidget() {
  const { data: financial, isLoading } = useQuery({
    queryKey: ['/api/family/financial'],
    queryFn: async () => {
      const res = await fetch('/api/family/financial', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch financial data');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const monthlyAmount = financial?.monthlyAmount || 15000;
  const totalSpent = financial?.totalSpent || 45000;
  const nextPayment = financial?.nextPayment || '15th Jan';
  const paymentMethod = financial?.paymentMethod || 'UPI Auto-Pay';

  return (
    <Card data-testid="widget-family-financial">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <IndianRupee className="h-4 w-4 mr-2" />
          Payment & Billing
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Monthly Amount</p>
              <p className="text-lg font-bold">₹{(monthlyAmount / 1000).toFixed(0)}K</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Total Spent</p>
              <p className="text-lg font-bold">₹{(totalSpent / 1000).toFixed(0)}K</p>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Next Payment</span>
              <span className="font-medium">{nextPayment}</span>
            </div>
            <div className="flex justify-between text-xs">
              <span>Payment Method</span>
              <span className="font-medium">{paymentMethod}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-xs text-green-600">Auto-pay enabled</span>
          </div>

          <Button size="sm" variant="outline" className="w-full" data-testid="button-view-bills">
            <FileText className="h-4 w-4 mr-2" />
            View Bills & Receipts
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Family Emergency Contacts Widget
export function FamilyEmergencyWidget() {
  const { data: emergency, isLoading } = useQuery({
    queryKey: ['/api/family/emergency'],
    queryFn: async () => {
      const res = await fetch('/api/family/emergency', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch emergency data');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const alerts = emergency?.alerts || [];
  const emergencyNumber = emergency?.emergencyNumber || '+91-98765-43210';
  const lastAlert = emergency?.lastAlert || null;

  return (
    <Card data-testid="widget-family-emergency" className="bg-gradient-to-br from-red-50 to-pink-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Shield className="h-4 w-4 mr-2 text-red-500" />
          Emergency & Alerts
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {lastAlert ? (
            <div className="p-2 bg-red-100 rounded border-l-4 border-red-400">
              <p className="text-xs font-medium text-red-800">Recent Alert</p>
              <p className="text-xs text-red-600">{lastAlert}</p>
            </div>
          ) : (
            <div className="p-2 bg-green-100 rounded border-l-4 border-green-400">
              <p className="text-xs font-medium text-green-800">All Clear</p>
              <p className="text-xs text-green-600">No recent alerts</p>
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Emergency Contact</p>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">{emergencyNumber}</span>
              <Button size="sm" variant="outline" className="bg-red-50 border-red-200" data-testid="button-emergency-call">
                <Phone className="h-3 w-3 text-red-600" />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" className="text-xs" data-testid="button-medical-alert">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Medical Alert
            </Button>
            <Button size="sm" variant="outline" className="text-xs" data-testid="button-family-notify">
              <Users className="h-3 w-3 mr-1" />
              Notify Family
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Family Schedule Widget
export function FamilyScheduleWidget() {
  const { data: schedule, isLoading } = useQuery({
    queryKey: ['/api/family/schedule'],
    queryFn: async () => {
      const res = await fetch('/api/family/schedule', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch schedule');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const upcoming = schedule?.upcoming || [];
  const todayVisits = schedule?.todayVisits || 2;
  const weeklyHours = schedule?.weeklyHours || 18;

  return (
    <Card data-testid="widget-family-schedule">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Calendar className="h-4 w-4 mr-2" />
          Care Schedule
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Today's Visits</p>
              <p className="text-xl font-bold">{todayVisits}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Weekly Hours</p>
              <p className="text-xl font-bold">{weeklyHours}h</p>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium">Upcoming This Week</p>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span>Morning Care</span>
                <span className="text-muted-foreground">Today 9:00 AM</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Physiotherapy</span>
                <span className="text-muted-foreground">Tomorrow 2:00 PM</span>
              </div>
              <div className="flex justify-between text-xs">
                <span>Nurse Visit</span>
                <span className="text-muted-foreground">Friday 11:00 AM</span>
              </div>
            </div>
          </div>

          <Button size="sm" variant="outline" className="w-full" data-testid="button-view-full-schedule">
            <Calendar className="h-4 w-4 mr-2" />
            View Full Schedule
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}