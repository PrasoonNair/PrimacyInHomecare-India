import { QuickActions } from './QuickActions';
import { WhatsAppIntegration } from './WhatsAppIntegration';
import { SmartScheduler } from './SmartScheduler';
import { UPIPayment } from './UPIPayment';
import { MultiLanguageSupport } from './MultiLanguageSupport';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  TrendingUp, Users, Clock, IndianRupee, 
  Activity, Target, Zap, Globe 
} from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export function ProductivityDashboard() {
  // Productivity metrics
  const productivityMetrics = {
    efficiency: 87,
    tasksCompleted: 145,
    timesSaved: '3.5 hrs',
    automationRate: 72,
    responseTime: '12 mins',
    customerSatisfaction: 4.8
  };

  const efficiencyGains = [
    { feature: 'WhatsApp Automation', improvement: '+45%', timeSaved: '2 hrs/day' },
    { feature: 'Smart Scheduling', improvement: '+38%', timeSaved: '1.5 hrs/day' },
    { feature: 'Voice Commands', improvement: '+25%', timeSaved: '45 mins/day' },
    { feature: 'UPI Integration', improvement: '+60%', timeSaved: '1 hr/day' },
    { feature: 'Multi-language', improvement: '+30%', timeSaved: '30 mins/day' }
  ];

  return (
    <div className="space-y-6">
      {/* Productivity Overview */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Zap className="h-8 w-8 text-yellow-500 mb-2" />
              <p className="text-2xl font-bold">{productivityMetrics.efficiency}%</p>
              <p className="text-xs text-gray-500">Efficiency</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Target className="h-8 w-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold">{productivityMetrics.tasksCompleted}</p>
              <p className="text-xs text-gray-500">Tasks Today</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Clock className="h-8 w-8 text-blue-500 mb-2" />
              <p className="text-2xl font-bold">{productivityMetrics.timesSaved}</p>
              <p className="text-xs text-gray-500">Time Saved</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Activity className="h-8 w-8 text-purple-500 mb-2" />
              <p className="text-2xl font-bold">{productivityMetrics.automationRate}%</p>
              <p className="text-xs text-gray-500">Automated</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <Users className="h-8 w-8 text-indigo-500 mb-2" />
              <p className="text-2xl font-bold">{productivityMetrics.responseTime}</p>
              <p className="text-xs text-gray-500">Response</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col items-center">
              <TrendingUp className="h-8 w-8 text-green-500 mb-2" />
              <p className="text-2xl font-bold">{productivityMetrics.customerSatisfaction}</p>
              <p className="text-xs text-gray-500">Rating</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Efficiency Gains */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Efficiency Gains
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {efficiencyGains.map((gain, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <p className="font-medium text-sm">{gain.feature}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      {gain.improvement}
                    </Badge>
                    <span className="text-xs text-gray-500">Saves {gain.timeSaved}</span>
                  </div>
                </div>
                <Progress 
                  value={parseInt(gain.improvement.replace(/[^0-9]/g, ''))} 
                  className="w-24 h-2"
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Feature Tabs */}
      <Tabs defaultValue="whatsapp" className="space-y-4">
        <TabsList className="grid grid-cols-2 md:grid-cols-5 w-full">
          <TabsTrigger value="whatsapp" data-testid="tab-whatsapp">WhatsApp</TabsTrigger>
          <TabsTrigger value="scheduler" data-testid="tab-scheduler">Scheduler</TabsTrigger>
          <TabsTrigger value="payment" data-testid="tab-payment">Payments</TabsTrigger>
          <TabsTrigger value="language" data-testid="tab-language">Languages</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="whatsapp">
          <WhatsAppIntegration />
        </TabsContent>

        <TabsContent value="scheduler">
          <SmartScheduler />
        </TabsContent>

        <TabsContent value="payment">
          <UPIPayment />
        </TabsContent>

        <TabsContent value="language">
          <MultiLanguageSupport />
        </TabsContent>

        <TabsContent value="analytics">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Real-time Analytics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Peak Hours Analysis</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Morning (7-10 AM)</span>
                      <span className="font-medium">85% busy</span>
                    </div>
                    <Progress value={85} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span>Afternoon (2-5 PM)</span>
                      <span className="font-medium">65% busy</span>
                    </div>
                    <Progress value={65} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span>Evening (6-8 PM)</span>
                      <span className="font-medium">45% busy</span>
                    </div>
                    <Progress value={45} className="h-2" />
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm">Service Distribution</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Elderly Care</span>
                      <div className="flex items-center gap-2">
                        <Progress value={45} className="w-20 h-2" />
                        <span className="text-sm font-medium">45%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Post-Surgery</span>
                      <div className="flex items-center gap-2">
                        <Progress value={30} className="w-20 h-2" />
                        <span className="text-sm font-medium">30%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Chronic Care</span>
                      <div className="flex items-center gap-2">
                        <Progress value={25} className="w-20 h-2" />
                        <span className="text-sm font-medium">25%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Regional Performance */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium text-sm mb-3">Regional Performance</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Mumbai</p>
                    <p className="text-lg font-bold">₹4.5L</p>
                    <p className="text-xs text-green-600">↑ 12%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Delhi NCR</p>
                    <p className="text-lg font-bold">₹3.8L</p>
                    <p className="text-xs text-green-600">↑ 8%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Bangalore</p>
                    <p className="text-lg font-bold">₹3.2L</p>
                    <p className="text-xs text-green-600">↑ 15%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Chennai</p>
                    <p className="text-lg font-bold">₹2.9L</p>
                    <p className="text-xs text-green-600">↑ 10%</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* AI Insights */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-purple-600" />
              AI-Powered Insights
            </span>
            <Badge className="bg-purple-600">Live</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-4 rounded-lg">
              <p className="text-sm font-medium text-purple-600 mb-1">Prediction</p>
              <p className="text-xs">Tomorrow's peak hours: 10-11 AM</p>
              <p className="text-xs text-gray-500 mt-1">Recommend scheduling 3 extra staff</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="text-sm font-medium text-blue-600 mb-1">Optimization</p>
              <p className="text-xs">Route optimization can save ₹2,400/day</p>
              <p className="text-xs text-gray-500 mt-1">Implement suggested routes</p>
            </div>
            <div className="bg-white p-4 rounded-lg">
              <p className="text-sm font-medium text-green-600 mb-1">Revenue Opportunity</p>
              <p className="text-xs">Untapped market in Thane region</p>
              <p className="text-xs text-gray-500 mt-1">Potential: ₹15L/month</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}