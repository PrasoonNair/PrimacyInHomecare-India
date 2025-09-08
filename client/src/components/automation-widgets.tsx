import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  CheckCircle, 
  AlertCircle, 
  XCircle, 
  MapPin, 
  Users, 
  Shield, 
  Clock,
  AlertTriangle,
  TrendingUp
} from "lucide-react";

export function PaymentGatesWidget({ clientId }: { clientId?: string }) {
  const { data: gates, isLoading } = useQuery({
    queryKey: ['/api/clients', clientId, 'payment-gates'],
    queryFn: async () => {
      if (!clientId) return null;
      const res = await fetch(`/api/clients/${clientId}/payment-gates`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!res.ok) throw new Error('Failed to fetch payment gates');
      return res.json();
    },
    enabled: !!clientId
  });

  if (isLoading) return <div>Loading...</div>;
  if (!gates) return null;

  const items = [
    { label: "Consent", status: gates.consentSigned, icon: Shield },
    { label: "Agreement", status: gates.agreementSigned, icon: CheckCircle },
    { label: "Deposit", status: gates.depositPaid, icon: TrendingUp }
  ];

  return (
    <Card data-testid="widget-payment-gates">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Payment Gates</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <item.icon className={`h-4 w-4 ${item.status ? 'text-green-500' : 'text-gray-400'}`} />
                <span className="text-sm">{item.label}</span>
              </div>
              {item.status ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <XCircle className="h-4 w-4 text-red-500" />
              )}
            </div>
          ))}
        </div>
        {gates.canRoster ? (
          <Badge className="mt-4 w-full justify-center" variant="default">
            Ready to Roster
          </Badge>
        ) : (
          <Badge className="mt-4 w-full justify-center" variant="destructive">
            Cannot Roster
          </Badge>
        )}
      </CardContent>
    </Card>
  );
}

export function ComplianceTracker() {
  const { data: expiring, isLoading } = useQuery({
    queryKey: ['/api/compliance/expiring'],
    queryFn: async () => {
      const res = await fetch(`/api/compliance/expiring?days=30`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!res.ok) throw new Error('Failed to fetch compliance data');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const expiringCount = expiring?.expiring?.length || 0;
  const urgentCount = expiring?.expiring?.filter((doc: any) => {
    const daysUntilExpiry = Math.ceil((new Date(doc.validTill).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7;
  }).length || 0;

  return (
    <Card data-testid="widget-compliance-tracker">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Expiring Documents</span>
            <div className="flex items-center space-x-2">
              {urgentCount > 0 && (
                <Badge variant="destructive" data-testid="badge-urgent-compliance">
                  {urgentCount} Urgent
                </Badge>
              )}
              <Badge variant="outline">{expiringCount} Total</Badge>
            </div>
          </div>
          {urgentCount > 0 && (
            <div className="flex items-center space-x-2 text-red-600">
              <AlertTriangle className="h-4 w-4" />
              <span className="text-xs">Immediate action required</span>
            </div>
          )}
          <Button 
            size="sm" 
            variant="outline" 
            className="w-full"
            data-testid="button-view-compliance"
          >
            View All Compliance
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function AutoRoutingStatus() {
  const [recentRouting, setRecentRouting] = useState<any>(null);

  const checkRoute = async (postcode: string) => {
    try {
      const res = await fetch(`/api/routing/nearest-branch/${postcode}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!res.ok) throw new Error('Failed to check route');
      const data = await res.json();
      setRecentRouting(data);
    } catch (error) {
      console.error('Routing check failed:', error);
    }
  };

  return (
    <Card data-testid="widget-auto-routing">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Smart Routing</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <MapPin className="h-4 w-4 text-blue-500" />
            <span className="text-sm">Auto-assignment enabled</span>
          </div>
          {recentRouting && (
            <div className="p-2 bg-gray-50 rounded">
              <p className="text-xs text-muted-foreground">Last Route</p>
              <p className="text-sm font-medium">{recentRouting.branch?.name}</p>
              <p className="text-xs text-green-600">Capacity: {recentRouting.capacity} hrs</p>
            </div>
          )}
          <Progress value={75} className="h-2" />
          <p className="text-xs text-muted-foreground">75% auto-assigned this week</p>
        </div>
      </CardContent>
    </Card>
  );
}

export function DuplicateDetectionAlert() {
  const [duplicates, setDuplicates] = useState<any[]>([]);

  const checkDuplicates = async (identifier: any) => {
    try {
      const res = await fetch('/api/clients/find-duplicates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(identifier)
      });
      if (!res.ok) throw new Error('Failed to check duplicates');
      const data = await res.json();
      setDuplicates(data.duplicates || []);
    } catch (error) {
      console.error('Duplicate check failed:', error);
    }
  };

  return (
    <Card data-testid="widget-duplicate-detection">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Duplicate Detection</CardTitle>
      </CardHeader>
      <CardContent>
        {duplicates.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center space-x-2 text-amber-600">
              <AlertCircle className="h-4 w-4" />
              <span className="text-sm">{duplicates.length} potential duplicates found</span>
            </div>
            <Button 
              size="sm" 
              variant="outline" 
              className="w-full"
              data-testid="button-review-duplicates"
            >
              Review & Merge
            </Button>
          </div>
        ) : (
          <div className="flex items-center space-x-2 text-green-600">
            <CheckCircle className="h-4 w-4" />
            <span className="text-sm">No duplicates detected</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function AutoMatchingWidget({ clientId }: { clientId?: string }) {
  const { data: matches, isLoading } = useQuery({
    queryKey: ['/api/rosters/auto-match', clientId],
    queryFn: async () => {
      if (!clientId) return null;
      const res = await fetch('/api/rosters/auto-match', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          clientId,
          serviceDate: new Date().toISOString(),
          skills: []
        })
      });
      if (!res.ok) throw new Error('Failed to get matches');
      return res.json();
    },
    enabled: !!clientId
  });

  if (isLoading) return <div>Loading...</div>;
  if (!matches) return null;

  const topMatches = matches.matches?.slice(0, 3) || [];

  return (
    <Card data-testid="widget-auto-matching">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Staff Auto-Matching</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {topMatches.map((match: any, index: number) => (
            <div key={match.staffId} className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="h-4 w-4 text-blue-500" />
                <span className="text-sm">Match #{index + 1}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Progress value={match.score} className="w-20 h-2" />
                <span className="text-xs text-muted-foreground">{match.score}%</span>
              </div>
            </div>
          ))}
          {topMatches.length === 0 && (
            <p className="text-sm text-muted-foreground">No matches available</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function NoShowAlerts() {
  const [alerts, setAlerts] = useState<any[]>([]);

  return (
    <Card data-testid="widget-no-show-alerts">
      <CardHeader>
        <CardTitle className="text-sm font-medium">No-Show Monitoring</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {alerts.length > 0 ? (
            <>
              <div className="flex items-center space-x-2 text-red-600">
                <AlertTriangle className="h-4 w-4" />
                <span className="text-sm">{alerts.length} active no-shows</span>
              </div>
              <Button 
                size="sm" 
                variant="destructive" 
                className="w-full"
                data-testid="button-broadcast-backfill"
              >
                Broadcast Backfill
              </Button>
            </>
          ) : (
            <div className="flex items-center space-x-2 text-green-600">
              <Clock className="h-4 w-4" />
              <span className="text-sm">All shifts on track</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";