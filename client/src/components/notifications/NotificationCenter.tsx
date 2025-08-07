import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Bell, 
  BellOff, 
  CheckCircle, 
  AlertCircle, 
  Info,
  Trash2,
  Settings,
  Clock,
  User,
  Calendar,
  MessageSquare,
  Mail,
  Phone
} from "lucide-react";
import { useState } from "react";

interface Notification {
  id: string;
  type: 'alert' | 'info' | 'success' | 'warning';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  priority: 'high' | 'medium' | 'low';
  category: string;
  actionRequired?: boolean;
}

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: 'alert',
      title: "Critical: Staff Shortage",
      message: "Only 2 care team members available for tomorrow's shift in Mumbai Central",
      timestamp: "10 minutes ago",
      read: false,
      priority: 'high',
      category: 'Staffing',
      actionRequired: true
    },
    {
      id: "2",
      type: 'warning',
      title: "Compliance Deadline Approaching",
      message: "Annual safety training certification expires in 3 days for 5 staff members",
      timestamp: "1 hour ago",
      read: false,
      priority: 'high',
      category: 'Compliance'
    },
    {
      id: "3",
      type: 'success',
      title: "Assessment Completed",
      message: "Geriatric assessment for Mrs. Sharma completed successfully",
      timestamp: "2 hours ago",
      read: true,
      priority: 'low',
      category: 'Clinical'
    },
    {
      id: "4",
      type: 'info',
      title: "New Referral Received",
      message: "New client referral from Dr. Patel for home care services",
      timestamp: "3 hours ago",
      read: true,
      priority: 'medium',
      category: 'Referrals'
    },
    {
      id: "5",
      type: 'warning',
      title: "Invoice Pending Approval",
      message: "3 invoices totaling ₹45,000 pending approval for more than 48 hours",
      timestamp: "5 hours ago",
      read: false,
      priority: 'medium',
      category: 'Finance'
    }
  ]);

  const [notificationSettings, setNotificationSettings] = useState({
    email: true,
    sms: false,
    push: true,
    staffing: true,
    clinical: true,
    compliance: true,
    finance: true,
    referrals: true
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert': return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'warning': return <AlertCircle className="h-5 w-5 text-orange-600" />;
      case 'success': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'info': return <Info className="h-5 w-5 text-blue-600" />;
      default: return <Bell className="h-5 w-5 text-gray-600" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const clearAll = () => {
    setNotifications([]);
  };

  // Notification summary by category
  const categorySummary = notifications.reduce((acc, notif) => {
    acc[notif.category] = (acc[notif.category] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Bell className="h-6 w-6" />
          <div>
            <h2 className="text-2xl font-bold">Notification Center</h2>
            <p className="text-gray-600">Manage your alerts and notifications</p>
          </div>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="ml-2">
              {unreadCount} unread
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={markAllAsRead}>
            <CheckCircle className="h-4 w-4 mr-2" />
            Mark all read
          </Button>
          <Button variant="outline" onClick={clearAll}>
            <Trash2 className="h-4 w-4 mr-2" />
            Clear all
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total</p>
                <p className="text-2xl font-bold">{notifications.length}</p>
              </div>
              <Bell className="h-8 w-8 text-gray-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Unread</p>
                <p className="text-2xl font-bold text-red-600">{unreadCount}</p>
              </div>
              <BellOff className="h-8 w-8 text-red-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">High Priority</p>
                <p className="text-2xl font-bold text-orange-600">
                  {notifications.filter(n => n.priority === 'high').length}
                </p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-400" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Action Required</p>
                <p className="text-2xl font-bold text-blue-600">
                  {notifications.filter(n => n.actionRequired).length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Notifications</TabsTrigger>
          <TabsTrigger value="unread">Unread</TabsTrigger>
          <TabsTrigger value="priority">High Priority</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        {/* All Notifications */}
        <TabsContent value="all">
          <Card>
            <CardHeader>
              <CardTitle>Recent Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`p-4 border rounded-lg ${!notification.read ? 'bg-blue-50 border-blue-200' : ''}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getIcon(notification.type)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold">{notification.title}</p>
                              <Badge variant={getPriorityBadge(notification.priority as any)}>
                                {notification.priority}
                              </Badge>
                              <Badge variant="outline">{notification.category}</Badge>
                              {notification.actionRequired && (
                                <Badge variant="default">Action Required</Badge>
                              )}
                            </div>
                            <p className="text-sm text-gray-700">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {notification.timestamp}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          {!notification.read && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => markAsRead(notification.id)}
                            >
                              Mark read
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteNotification(notification.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Unread Notifications */}
        <TabsContent value="unread">
          <Card>
            <CardHeader>
              <CardTitle>Unread Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {notifications.filter(n => !n.read).map((notification) => (
                    <div
                      key={notification.id}
                      className="p-4 border rounded-lg bg-blue-50 border-blue-200"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getIcon(notification.type)}
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <p className="font-semibold">{notification.title}</p>
                              <Badge variant={getPriorityBadge(notification.priority as any)}>
                                {notification.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-700">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2">{notification.timestamp}</p>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => markAsRead(notification.id)}
                        >
                          Mark read
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* High Priority */}
        <TabsContent value="priority">
          <Card>
            <CardHeader>
              <CardTitle>High Priority Notifications</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {notifications.filter(n => n.priority === 'high').map((notification) => (
                    <div
                      key={notification.id}
                      className="p-4 border rounded-lg border-red-200 bg-red-50"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          {getIcon(notification.type)}
                          <div className="flex-1">
                            <p className="font-semibold">{notification.title}</p>
                            <p className="text-sm text-gray-700 mt-1">{notification.message}</p>
                            <p className="text-xs text-gray-500 mt-2">{notification.timestamp}</p>
                          </div>
                        </div>
                        {notification.actionRequired && (
                          <Button size="sm">Take Action</Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings */}
        <TabsContent value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Notification Preferences
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <Label htmlFor="email">Email Notifications</Label>
                    </div>
                    <Switch
                      id="email"
                      checked={notificationSettings.email}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, email: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <Label htmlFor="sms">SMS Notifications</Label>
                    </div>
                    <Switch
                      id="sms"
                      checked={notificationSettings.sms}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, sms: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="h-4 w-4" />
                      <Label htmlFor="push">Push Notifications</Label>
                    </div>
                    <Switch
                      id="push"
                      checked={notificationSettings.push}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, push: checked }))
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Category Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="staffing">Staffing Alerts</Label>
                    <Switch
                      id="staffing"
                      checked={notificationSettings.staffing}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, staffing: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="clinical">Clinical Updates</Label>
                    <Switch
                      id="clinical"
                      checked={notificationSettings.clinical}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, clinical: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="compliance">Compliance Reminders</Label>
                    <Switch
                      id="compliance"
                      checked={notificationSettings.compliance}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, compliance: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="finance">Finance Notifications</Label>
                    <Switch
                      id="finance"
                      checked={notificationSettings.finance}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, finance: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label htmlFor="referrals">New Referrals</Label>
                    <Switch
                      id="referrals"
                      checked={notificationSettings.referrals}
                      onCheckedChange={(checked) => 
                        setNotificationSettings(prev => ({ ...prev, referrals: checked }))
                      }
                    />
                  </div>
                </div>
                <Button className="w-full mt-4">Save Preferences</Button>
              </CardContent>
            </Card>
          </div>

          {/* Category Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Notification Summary by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(categorySummary).map(([category, count]) => (
                  <div key={category} className="text-center p-4 border rounded-lg">
                    <p className="text-sm text-gray-600">{category}</p>
                    <p className="text-2xl font-bold">{count}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default NotificationCenter;