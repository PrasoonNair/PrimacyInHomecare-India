import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Heart, Calendar, MessageCircle, FileText, Phone, Video } from "lucide-react";

export default function FamilyMemberDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Family Care Portal</h1>
          <p className="text-muted-foreground">Stay connected with your loved one's care</p>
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

      {/* Care Schedule & Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-weekly-schedule">
          <CardHeader>
            <CardTitle>This Week's Care Schedule</CardTitle>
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

        <Card data-testid="card-care-progress">
          <CardHeader>
            <CardTitle>Care Progress</CardTitle>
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
      </div>
    </div>
  );
}