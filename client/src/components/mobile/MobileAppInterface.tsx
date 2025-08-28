import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { 
  Smartphone, 
  Calendar, 
  MapPin, 
  Clock, 
  Heart, 
  CheckCircle, 
  AlertTriangle,
  Navigation,
  Phone,
  MessageCircle,
  Camera,
  Mic,
  Users,
  Activity,
  Target,
  Star,
  Bell,
  Settings,
  Menu,
  Home,
  FileText,
  User
} from "lucide-react";

interface MobileFeature {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  status: 'available' | 'beta' | 'coming-soon';
  userRoles: string[];
}

interface Visit {
  id: string;
  clientName: string;
  address: string;
  time: string;
  duration: string;
  status: 'upcoming' | 'in-progress' | 'completed';
  type: 'assessment' | 'care' | 'follow-up';
}

const mobileFeatures: MobileFeature[] = [
  {
    id: 'gps-tracking',
    title: 'GPS Visit Tracking',
    description: 'Automatic location verification for visit check-in/out',
    icon: <MapPin className="w-5 h-5" />,
    status: 'available',
    userRoles: ['care_team_member', 'implementor']
  },
  {
    id: 'offline-documentation',
    title: 'Offline Documentation',
    description: 'Complete visit notes even without internet connection',
    icon: <FileText className="w-5 h-5" />,
    status: 'available',
    userRoles: ['care_team_member', 'implementor']
  },
  {
    id: 'voice-notes',
    title: 'Voice-to-Text Notes',
    description: 'Quick documentation using voice recording',
    icon: <Mic className="w-5 h-5" />,
    status: 'beta',
    userRoles: ['care_team_member', 'implementor']
  },
  {
    id: 'emergency-alerts',
    title: 'Emergency Alerts',
    description: 'Instant emergency notification system',
    icon: <AlertTriangle className="w-5 h-5" />,
    status: 'available',
    userRoles: ['care_team_member', 'implementor', 'administrator']
  },
  {
    id: 'client-communication',
    title: 'Client Communication',
    description: 'Secure messaging with clients and families',
    icon: <MessageCircle className="w-5 h-5" />,
    status: 'available',
    userRoles: ['care_team_member', 'implementor']
  },
  {
    id: 'photo-documentation',
    title: 'Photo Documentation',
    description: 'Capture and attach photos to visit records',
    icon: <Camera className="w-5 h-5" />,
    status: 'available',
    userRoles: ['care_team_member', 'implementor']
  },
  {
    id: 'navigation-assist',
    title: 'Navigation Assistant',
    description: 'Turn-by-turn directions to client locations',
    icon: <Navigation className="w-5 h-5" />,
    status: 'available',
    userRoles: ['care_team_member', 'implementor']
  },
  {
    id: 'quick-assessment',
    title: 'Quick Assessment Tools',
    description: 'Mobile-optimized assessment forms',
    icon: <Target className="w-5 h-5" />,
    status: 'beta',
    userRoles: ['implementor']
  }
];

const sampleVisits: Visit[] = [
  {
    id: '1',
    clientName: 'Ramesh Patel',
    address: 'Andheri West, Mumbai',
    time: '09:00 AM',
    duration: '2 hours',
    status: 'upcoming',
    type: 'assessment'
  },
  {
    id: '2',
    clientName: 'Sushma Krishnan',
    address: 'Koramangala, Bangalore',
    time: '02:00 PM',
    duration: '1.5 hours',
    status: 'upcoming',
    type: 'care'
  },
  {
    id: '3',
    clientName: 'Meera Sharma',
    address: 'Bandra East, Mumbai',
    time: '04:30 PM',
    duration: '1 hour',
    status: 'upcoming',
    type: 'follow-up'
  }
];

export default function MobileAppInterface() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedTab, setSelectedTab] = useState('overview');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200';
      case 'beta': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'coming-soon': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getVisitStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'in-progress': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'assessment': return <Target className="w-4 h-4" />;
      case 'care': return <Heart className="w-4 h-4" />;
      case 'follow-up': return <CheckCircle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const userRoleFeatures = mobileFeatures.filter(feature => 
    feature.userRoles.includes(user?.role || '')
  );

  return (
    <div className="max-w-md mx-auto bg-white dark:bg-gray-900 min-h-screen">
      {/* Mobile Header */}
      <header className="bg-blue-600 text-white p-4 sticky top-0 z-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <Heart className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h1 className="font-semibold">Primacy Care</h1>
              <p className="text-xs text-blue-100">
                {currentTime.toLocaleTimeString('en-IN', { 
                  hour: '2-digit', 
                  minute: '2-digit',
                  hour12: true 
                })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="text-white hover:bg-blue-700">
              <Bell className="w-5 h-5" />
            </Button>
            <Button size="sm" variant="ghost" className="text-white hover:bg-blue-700">
              <Menu className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </header>

      {/* User Info */}
      <div className="p-4 bg-blue-50 dark:bg-blue-950/20">
        <div className="flex items-center gap-3">
          <Avatar>
            <AvatarImage src={user?.profileImageUrl} />
            <AvatarFallback className="bg-blue-600 text-white">
              {user?.firstName?.[0]}{user?.lastName?.[0]}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <h2 className="font-semibold text-gray-900 dark:text-white">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 capitalize">
              {user?.role?.replace('_', ' ')} • {user?.district}
            </p>
          </div>
          <Badge className="bg-green-100 text-green-700 border-green-200">
            Online
          </Badge>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b bg-white dark:bg-gray-900">
        {[
          { id: 'overview', label: 'Overview', icon: <Home className="w-4 h-4" /> },
          { id: 'schedule', label: 'Schedule', icon: <Calendar className="w-4 h-4" /> },
          { id: 'features', label: 'Features', icon: <Smartphone className="w-4 h-4" /> },
          { id: 'profile', label: 'Profile', icon: <User className="w-4 h-4" /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setSelectedTab(tab.id)}
            className={`flex-1 py-3 px-2 text-center text-xs font-medium border-b-2 transition-colors ${
              selectedTab === tab.id
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
            data-testid={`mobile-tab-${tab.id}`}
          >
            <div className="flex flex-col items-center gap-1">
              {tab.icon}
              {tab.label}
            </div>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-4 space-y-4">
        {selectedTab === 'overview' && (
          <>
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-3">
              <Card>
                <CardContent className="p-3 text-center">
                  <div className="text-lg font-bold text-blue-600">3</div>
                  <div className="text-xs text-gray-600">Today's Visits</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-3 text-center">
                  <div className="text-lg font-bold text-green-600">96%</div>
                  <div className="text-xs text-gray-600">Completion Rate</div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-auto p-3 flex flex-col gap-1"
                    data-testid="quick-start-visit"
                  >
                    <Clock className="w-5 h-5" />
                    <span className="text-xs">Start Visit</span>
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-auto p-3 flex flex-col gap-1"
                    data-testid="quick-emergency"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    <span className="text-xs">Emergency</span>
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-auto p-3 flex flex-col gap-1"
                    data-testid="quick-navigation"
                  >
                    <Navigation className="w-5 h-5" />
                    <span className="text-xs">Navigate</span>
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="h-auto p-3 flex flex-col gap-1"
                    data-testid="quick-notes"
                  >
                    <FileText className="w-5 h-5" />
                    <span className="text-xs">Quick Notes</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Next Visit */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">Next Visit</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    {getTypeIcon('assessment')}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm">Ramesh Patel</h4>
                    <p className="text-xs text-gray-600">Andheri West, Mumbai</p>
                    <p className="text-xs text-blue-600">09:00 AM • 2 hours</p>
                  </div>
                  <Button size="sm" data-testid="start-next-visit">
                    Start
                  </Button>
                </div>
              </CardContent>
            </Card>
          </>
        )}

        {selectedTab === 'schedule' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Today's Schedule</h3>
              <Badge variant="outline">{sampleVisits.length} visits</Badge>
            </div>
            
            <div className="space-y-3">
              {sampleVisits.map((visit) => (
                <Card key={visit.id} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getTypeIcon(visit.type)}
                        <span className="font-medium text-sm">{visit.clientName}</span>
                      </div>
                      <Badge className={getVisitStatusColor(visit.status)}>
                        {visit.status.replace('-', ' ')}
                      </Badge>
                    </div>
                    <div className="space-y-1 text-xs text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        {visit.address}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {visit.time} • {visit.duration}
                      </div>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline" className="flex-1">
                        <Navigation className="w-3 h-3 mr-1" />
                        Navigate
                      </Button>
                      <Button size="sm" variant="outline" className="flex-1">
                        <Phone className="w-3 h-3 mr-1" />
                        Call
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {selectedTab === 'features' && (
          <>
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Mobile Features</h3>
              <Badge variant="outline">{userRoleFeatures.length} available</Badge>
            </div>
            
            <div className="space-y-3">
              {userRoleFeatures.map((feature) => (
                <Card key={feature.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                          {feature.icon}
                        </div>
                        <div>
                          <h4 className="font-medium text-sm">{feature.title}</h4>
                          <p className="text-xs text-gray-600">{feature.description}</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(feature.status)}>
                        {feature.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {selectedTab === 'profile' && (
          <>
            <Card>
              <CardContent className="p-4 text-center">
                <Avatar className="w-16 h-16 mx-auto mb-3">
                  <AvatarImage src={user?.profileImageUrl} />
                  <AvatarFallback className="bg-blue-600 text-white text-lg">
                    {user?.firstName?.[0]}{user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <h3 className="font-semibold">{user?.firstName} {user?.lastName}</h3>
                <p className="text-sm text-gray-600 capitalize">
                  {user?.role?.replace('_', ' ')}
                </p>
                <p className="text-xs text-gray-500">{user?.district}</p>
              </CardContent>
            </Card>

            <div className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/settings')}
                data-testid="profile-settings"
              >
                <Settings className="w-4 h-4 mr-3" />
                Settings
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/productivity-dashboard')}
                data-testid="profile-productivity"
              >
                <Activity className="w-4 h-4 mr-3" />
                Productivity Center
              </Button>
              
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => navigate('/help')}
                data-testid="profile-help"
              >
                <MessageCircle className="w-4 h-4 mr-3" />
                Help & Support
              </Button>
            </div>

            {/* Performance Stats */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm">This Month</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm">Visits Completed</span>
                  <span className="font-semibold">24/25</span>
                </div>
                <Progress value={96} className="h-2" />
                
                <div className="flex justify-between items-center">
                  <span className="text-sm">Client Satisfaction</span>
                  <span className="font-semibold">9.4/10</span>
                </div>
                <Progress value={94} className="h-2" />
                
                <div className="flex justify-between items-center">
                  <span className="text-sm">Documentation Speed</span>
                  <span className="font-semibold">12 min avg</span>
                </div>
                <Progress value={88} className="h-2" />
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 w-full max-w-md bg-white dark:bg-gray-900 border-t p-2">
        <div className="flex justify-around">
          <Button variant="ghost" size="sm" className="flex flex-col gap-1 h-auto py-2">
            <Home className="w-5 h-5" />
            <span className="text-xs">Home</span>
          </Button>
          <Button variant="ghost" size="sm" className="flex flex-col gap-1 h-auto py-2">
            <Calendar className="w-5 h-5" />
            <span className="text-xs">Schedule</span>
          </Button>
          <Button variant="ghost" size="sm" className="flex flex-col gap-1 h-auto py-2">
            <FileText className="w-5 h-5" />
            <span className="text-xs">Notes</span>
          </Button>
          <Button variant="ghost" size="sm" className="flex flex-col gap-1 h-auto py-2">
            <User className="w-5 h-5" />
            <span className="text-xs">Profile</span>
          </Button>
        </div>
      </div>

      {/* Add bottom padding to prevent content being hidden behind bottom nav */}
      <div className="h-20"></div>
    </div>
  );
}