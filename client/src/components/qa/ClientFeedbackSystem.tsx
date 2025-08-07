import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { 
  Star, 
  MessageSquare, 
  ThumbsUp, 
  ThumbsDown,
  TrendingUp,
  Users,
  Heart,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface FeedbackItem {
  id: string;
  clientName: string;
  date: string;
  rating: number;
  service: string;
  feedback: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  status: 'pending' | 'reviewed' | 'resolved';
  responseTime?: string;
}

export function ClientFeedbackSystem() {
  const [selectedRating, setSelectedRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [selectedService, setSelectedService] = useState("");

  // Sample feedback data
  const recentFeedback: FeedbackItem[] = [
    {
      id: "FB001",
      clientName: "Mrs. Priya Sharma",
      date: "2025-08-07",
      rating: 5,
      service: "Personal Care",
      feedback: "Excellent care provided by Nurse Anjali. Very professional and caring.",
      sentiment: 'positive',
      status: 'reviewed'
    },
    {
      id: "FB002",
      clientName: "Mr. Rajesh Kumar",
      date: "2025-08-06",
      rating: 4,
      service: "Physiotherapy",
      feedback: "Good progress with exercises. Would appreciate more frequent sessions.",
      sentiment: 'positive',
      status: 'resolved',
      responseTime: "2 hours"
    },
    {
      id: "FB003",
      clientName: "Mrs. Sunita Devi",
      date: "2025-08-05",
      rating: 3,
      service: "Medication Management",
      feedback: "Caregiver arrived late. Medication schedule was disrupted.",
      sentiment: 'negative',
      status: 'pending'
    },
    {
      id: "FB004",
      clientName: "Mr. Ahmed Khan",
      date: "2025-08-04",
      rating: 5,
      service: "Companionship",
      feedback: "Very happy with the companionship service. The caregiver is wonderful.",
      sentiment: 'positive',
      status: 'reviewed'
    }
  ];

  // Satisfaction metrics
  const satisfactionData = [
    { name: 'Very Satisfied', value: 45, color: '#10b981' },
    { name: 'Satisfied', value: 30, color: '#3b82f6' },
    { name: 'Neutral', value: 15, color: '#f59e0b' },
    { name: 'Dissatisfied', value: 7, color: '#ef4444' },
    { name: 'Very Dissatisfied', value: 3, color: '#991b1b' }
  ];

  // Service ratings
  const serviceRatings = [
    { service: 'Personal Care', rating: 4.7, responses: 156 },
    { service: 'Medical Care', rating: 4.8, responses: 98 },
    { service: 'Physiotherapy', rating: 4.5, responses: 67 },
    { service: 'Companionship', rating: 4.6, responses: 89 },
    { service: 'Meal Preparation', rating: 4.4, responses: 112 }
  ];

  // Feedback trends
  const feedbackTrends = [
    { month: 'Jan', positive: 75, neutral: 18, negative: 7 },
    { month: 'Feb', positive: 78, neutral: 16, negative: 6 },
    { month: 'Mar', positive: 80, neutral: 15, negative: 5 },
    { month: 'Apr', positive: 82, neutral: 13, negative: 5 },
    { month: 'May', positive: 83, neutral: 13, negative: 4 },
    { month: 'Jun', positive: 85, neutral: 11, negative: 4 },
    { month: 'Jul', positive: 86, neutral: 10, negative: 4 },
    { month: 'Aug', positive: 87, neutral: 10, negative: 3 }
  ];

  // Key metrics
  const metrics = {
    overallRating: 4.6,
    totalResponses: 522,
    responseRate: 78,
    nps: 72,
    avgResponseTime: "3.2 hours",
    resolvedIssues: 95
  };

  const renderStars = (rating: number, interactive: boolean = false) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= rating 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300'
            } ${interactive ? 'cursor-pointer hover:text-yellow-400' : ''}`}
            onClick={() => interactive && setSelectedRating(star)}
          />
        ))}
      </div>
    );
  };

  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <ThumbsUp className="h-4 w-4 text-green-600" />;
      case 'negative':
        return <ThumbsDown className="h-4 w-4 text-red-600" />;
      default:
        return <MessageSquare className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Client Feedback & Satisfaction</h2>
          <p className="text-gray-600">Monitor and respond to client feedback</p>
        </div>
        <Button>
          <MessageSquare className="h-4 w-4 mr-2" />
          Request Feedback
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Overall Rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold">{metrics.overallRating}</span>
              {renderStars(Math.round(metrics.overallRating))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Responses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.totalResponses}</div>
            <p className="text-xs text-gray-500">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.responseRate}%</div>
            <Progress value={metrics.responseRate} className="mt-1 h-1" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">NPS Score</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+{metrics.nps}</div>
            <p className="text-xs text-gray-500">Excellent</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Avg Response</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.avgResponseTime}</div>
            <p className="text-xs text-gray-500">To feedback</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Resolved</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.resolvedIssues}%</div>
            <p className="text-xs text-gray-500">Issues resolved</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Feedback Form */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Quick Feedback Form</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Service</Label>
              <RadioGroup value={selectedService} onValueChange={setSelectedService}>
                <div className="space-y-2 mt-2">
                  {['Personal Care', 'Medical Care', 'Physiotherapy', 'Companionship'].map(service => (
                    <div key={service} className="flex items-center space-x-2">
                      <RadioGroupItem value={service} id={service} />
                      <Label htmlFor={service} className="font-normal">{service}</Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>

            <div>
              <Label>Rating</Label>
              <div className="mt-2">
                {renderStars(selectedRating, true)}
              </div>
            </div>

            <div>
              <Label>Comments</Label>
              <Textarea
                placeholder="Share your experience..."
                value={feedbackText}
                onChange={(e) => setFeedbackText(e.target.value)}
                className="mt-2"
                rows={4}
              />
            </div>

            <Button className="w-full">
              Submit Feedback
            </Button>
          </CardContent>
        </Card>

        {/* Recent Feedback */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Feedback</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentFeedback.map((item) => (
                <div key={item.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">{item.clientName}</span>
                        {renderStars(item.rating)}
                        {getSentimentIcon(item.sentiment)}
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                        <span>{item.date}</span>
                        <span>•</span>
                        <span>{item.service}</span>
                      </div>
                    </div>
                    <Badge variant={
                      item.status === 'resolved' ? 'default' : 
                      item.status === 'reviewed' ? 'secondary' : 
                      'outline'
                    }>
                      {item.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700">{item.feedback}</p>
                  {item.responseTime && (
                    <div className="mt-2 flex items-center text-xs text-gray-500">
                      <Clock className="h-3 w-3 mr-1" />
                      Responded in {item.responseTime}
                    </div>
                  )}
                  {item.status === 'pending' && (
                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline">
                        Respond
                      </Button>
                      <Button size="sm" variant="outline">
                        Escalate
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Satisfaction Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Satisfaction Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={satisfactionData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {satisfactionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Feedback Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Feedback Sentiment Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={feedbackTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="positive" stackId="a" fill="#10b981" />
                <Bar dataKey="neutral" stackId="a" fill="#f59e0b" />
                <Bar dataKey="negative" stackId="a" fill="#ef4444" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Service Ratings */}
      <Card>
        <CardHeader>
          <CardTitle>Service Category Ratings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {serviceRatings.map((service, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium">{service.service}</span>
                    <div className="flex items-center gap-2">
                      {renderStars(Math.round(service.rating))}
                      <span className="text-sm font-semibold">{service.rating}</span>
                    </div>
                  </div>
                  <Progress value={service.rating * 20} className="h-2" />
                  <p className="text-xs text-gray-500 mt-1">{service.responses} responses</p>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Items */}
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center text-orange-800">
            <AlertCircle className="h-5 w-5 mr-2" />
            Action Required
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <span className="text-sm">3 pending feedback responses</span>
              <Button size="sm" variant="outline">Review</Button>
            </div>
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <span className="text-sm">2 escalated complaints require attention</span>
              <Button size="sm" variant="outline">Address</Button>
            </div>
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <span className="text-sm">Weekly feedback report due tomorrow</span>
              <Button size="sm" variant="outline">Generate</Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ClientFeedbackSystem;