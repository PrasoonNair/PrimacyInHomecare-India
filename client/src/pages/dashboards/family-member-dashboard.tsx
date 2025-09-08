import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { Heart, Calendar, MessageCircle, FileText, Phone, Video, BarChart3, UserPlus, Settings, CheckCircle, AlertCircle, Clock, Star, Bell } from "lucide-react";
import { 
  FamilyCareOverviewWidget,
  FamilyHealthMetricsWidget,
  FamilyCareTeamWidget,
  FamilyFinancialWidget,
  FamilyEmergencyWidget,
  FamilyScheduleWidget
} from "@/components/dashboard/family-analytics";

export default function FamilyMemberDashboard() {
  const { data: familyMetrics } = useQuery({
    queryKey: ['/api/family/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/family/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="Family Care Portal" 
          subtitle="Stay connected with your loved one's care" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-contact-carer">
            <Phone className="h-4 w-4 mr-2" />
            Contact Carer
          </Button>
          <Button variant="outline" data-testid="button-view-reports">
            <BarChart3 className="h-4 w-4 mr-2" />
            Care Reports
          </Button>
          <Button data-testid="button-family-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Care Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-next-visit">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Visit</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Today</div>
            <p className="text-xs text-muted-foreground">2:00 PM - Priya (Nurse)</p>
          </CardContent>
        </Card>

        <Card data-testid="card-care-hours">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Care Hours</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28h</div>
            <p className="text-xs text-muted-foreground">This week</p>
          </CardContent>
        </Card>

        <Card data-testid="card-unread-messages">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Messages</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">From care team</p>
          </CardContent>
        </Card>

        <Card data-testid="card-care-rating">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Care Quality</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">Excellent</div>
            <p className="text-xs text-muted-foreground">4.9/5 this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-recent-updates">
          <CardHeader>
            <CardTitle>Recent Care Updates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Morning Care Completed</p>
                    <p className="text-xs text-green-600">Priya Sharma (Nurse)</p>
                  </div>
                  <span className="text-xs text-muted-foreground">2 hours ago</span>
                </div>
                <p className="text-xs mt-2">Morning medication administered. Mom had a good breakfast and is in good spirits. Vitals are stable.</p>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Physiotherapy Session</p>
                    <p className="text-xs text-blue-600">Rajesh Kumar (Physiotherapist)</p>
                  </div>
                  <span className="text-xs text-muted-foreground">Yesterday</span>
                </div>
                <p className="text-xs mt-2">Excellent progress with mobility exercises. Mrs. Sharma walked 50 meters independently today.</p>
              </div>
              <div className="p-3 bg-purple-50 rounded border-l-4 border-purple-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Care Plan Updated</p>
                    <p className="text-xs text-purple-600">Dr. Sunita Rao (Coordinator)</p>
                  </div>
                  <span className="text-xs text-muted-foreground">2 days ago</span>
                </div>
                <p className="text-xs mt-2">Updated care plan to include additional physiotherapy sessions. Please review the attached document.</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-communication">
          <CardHeader>
            <CardTitle>Communication Center</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <button className="w-full p-3 bg-blue-50 hover:bg-blue-100 rounded border border-blue-200 flex items-center space-x-3">
                <MessageCircle className="h-5 w-5 text-blue-600" />
                <div className="text-left">
                  <p className="text-sm font-medium">Message Care Team</p>
                  <p className="text-xs text-muted-foreground">Send a message to coordinators</p>
                </div>
              </button>
              <button className="w-full p-3 bg-green-50 hover:bg-green-100 rounded border border-green-200 flex items-center space-x-3">
                <Phone className="h-5 w-5 text-green-600" />
                <div className="text-left">
                  <p className="text-sm font-medium">Emergency Contact</p>
                  <p className="text-xs text-muted-foreground">24/7 emergency support</p>
                </div>
              </button>
              <button className="w-full p-3 bg-purple-50 hover:bg-purple-100 rounded border border-purple-200 flex items-center space-x-3">
                <Video className="h-5 w-5 text-purple-600" />
                <div className="text-left">
                  <p className="text-sm font-medium">Video Call</p>
                  <p className="text-xs text-muted-foreground">Schedule family meeting</p>
                </div>
              </button>
              <button className="w-full p-3 bg-orange-50 hover:bg-orange-100 rounded border border-orange-200 flex items-center space-x-3">
                <FileText className="h-5 w-5 text-orange-600" />
                <div className="text-left">
                  <p className="text-sm font-medium">Care Reports</p>
                  <p className="text-xs text-muted-foreground">View detailed care reports</p>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Family KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-family-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Care Overview</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Care Quality Rating</span>
                <span className="text-sm font-medium text-green-600">4.9/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Care Plan Adherence</span>
                <span className="text-sm font-medium text-green-600">96%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Goal Achievement</span>
                <span className="text-sm font-medium text-green-600">92%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Family Satisfaction</span>
                <span className="text-sm font-medium text-green-600">5.0/5</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-message-team">
                <MessageCircle className="w-5 h-5 mb-1" />
                <span className="text-xs">Message Team</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-emergency-contact">
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Emergency</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-care-feedback">
                <Star className="w-5 h-5 mb-1" />
                <span className="text-xs">Give Feedback</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-schedule-meeting">
                <Video className="w-5 h-5 mb-1" />
                <span className="text-xs">Schedule Call</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Care Schedule & Family Communications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-weekly-schedule">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Calendar className="h-5 w-5" />
              <span>This Week's Care Schedule</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <div>
                  <span className="text-sm font-medium">Monday</span>
                  <p className="text-xs text-muted-foreground">Nursing care + Physiotherapy</p>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <div>
                  <span className="text-sm font-medium">Tuesday</span>
                  <p className="text-xs text-muted-foreground">Personal care + Companionship</p>
                </div>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Completed</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <div>
                  <span className="text-sm font-medium">Wednesday</span>
                  <p className="text-xs text-muted-foreground">Nursing care + Household support</p>
                </div>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">Today</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <div>
                  <span className="text-sm font-medium">Thursday</span>
                  <p className="text-xs text-muted-foreground">Physiotherapy + Personal care</p>
                </div>
                <span className="text-xs bg-gray-100 text-gray-800 px-2 py-1 rounded">Scheduled</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-family-notifications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Bell className="h-5 w-5" />
              <span>Important Notifications</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-green-800">Care Completed</p>
                    <p className="text-xs text-green-600">Morning medication and breakfast - 9:30 AM</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-view-care-note">
                    <FileText className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Upcoming Visit</p>
                    <p className="text-xs text-blue-600">Physiotherapy session tomorrow at 2:00 PM</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-remind-me">
                    <Bell className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Family Update</p>
                    <p className="text-xs text-amber-600">Monthly care review scheduled for next week</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-confirm-attendance">
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Family Analytics Dashboard */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Advanced Family Care Analytics</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <FamilyCareOverviewWidget />
          <FamilyHealthMetricsWidget />
          <FamilyCareTeamWidget />
          <FamilyFinancialWidget />
          <FamilyEmergencyWidget />
          <FamilyScheduleWidget />
        </div>
      </div>

      {/* Care Progress & Performance Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-care-progress">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5" />
              <span>Care Progress</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Mobility Improvement</span>
                  <span className="text-green-600">85%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Medication Compliance</span>
                  <span className="text-green-600">95%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-green-600 h-2 rounded-full" style={{ width: '95%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Overall Well-being</span>
                  <span className="text-blue-600">78%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-blue-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Care Goals Achievement</span>
                  <span className="text-purple-600">92%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-purple-600 h-2 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-family-satisfaction">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Star className="h-5 w-5" />
              <span>Family Experience</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded cursor-pointer hover:bg-green-100 transition-colors" data-testid="stat-care-quality">
                <div className="text-xl font-bold text-green-600">4.9</div>
                <div className="text-sm text-green-800">Care Quality</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition-colors" data-testid="stat-communication">
                <div className="text-xl font-bold text-blue-600">5.0</div>
                <div className="text-sm text-blue-800">Communication</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded cursor-pointer hover:bg-purple-100 transition-colors" data-testid="stat-punctuality">
                <div className="text-xl font-bold text-purple-600">98%</div>
                <div className="text-sm text-purple-800">Punctuality</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded cursor-pointer hover:bg-orange-100 transition-colors" data-testid="stat-satisfaction">
                <div className="text-xl font-bold text-orange-600">5.0</div>
                <div className="text-sm text-orange-800">Overall Rating</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}