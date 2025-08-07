import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { 
  Heart, 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Calendar,
  Users,
  AlertCircle,
  Smile,
  Frown,
  Meh,
  Filter
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { format, subDays, startOfWeek, endOfWeek } from "date-fns";

interface EmotionEntry {
  id: string;
  clientId: string;
  clientName: string;
  emotion: string;
  intensity: number;
  note?: string;
  createdAt: string;
  logDate: string;
}

interface EmotionStats {
  totalEntries: number;
  averageIntensity: number;
  emotionDistribution: Record<string, number>;
  trendsData: Array<{
    date: string;
    positive: number;
    neutral: number;
    negative: number;
    avgIntensity: number;
  }>;
  clientsTracked: number;
  recentEntries: EmotionEntry[];
}

const EMOTION_COLORS = {
  happy: "#10b981",
  content: "#3b82f6", 
  neutral: "#6b7280",
  anxious: "#f59e0b",
  sad: "#ef4444",
  angry: "#dc2626"
};

const EMOTION_ICONS = {
  happy: <Smile className="w-4 h-4" />,
  content: <Smile className="w-4 h-4" />,
  neutral: <Meh className="w-4 h-4" />,
  anxious: <AlertCircle className="w-4 h-4" />,
  sad: <Frown className="w-4 h-4" />,
  angry: <Frown className="w-4 h-4" />
};

export default function EmotionDashboard({ role = "general_manager", district = null }: { role?: string; district?: string | null }) {
  const [timeframe, setTimeframe] = useState("week");
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);

  // Fetch emotion data
  const { data: emotionData, isLoading } = useQuery<EmotionStats>({
    queryKey: ["/api/emotions/stats", timeframe, district],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("timeframe", timeframe);
      if (district) params.append("district", district);
      
      const response = await fetch(`/api/emotions/stats?${params}`);
      if (!response.ok) throw new Error("Failed to fetch emotion stats");
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-muted-foreground">Loading emotion tracking data...</div>
        </CardContent>
      </Card>
    );
  }

  const mockData: EmotionStats = emotionData || {
    totalEntries: 342,
    averageIntensity: 3.2,
    emotionDistribution: {
      happy: 120,
      content: 85,
      neutral: 52,
      anxious: 45,
      sad: 25,
      angry: 15
    },
    trendsData: Array.from({ length: 7 }, (_, i) => {
      const date = subDays(new Date(), 6 - i);
      return {
        date: format(date, "MMM dd"),
        positive: Math.floor(Math.random() * 30) + 20,
        neutral: Math.floor(Math.random() * 20) + 10,
        negative: Math.floor(Math.random() * 15) + 5,
        avgIntensity: (Math.random() * 2) + 2
      };
    }),
    clientsTracked: 156,
    recentEntries: [
      {
        id: "1",
        clientId: "c1",
        clientName: "Mrs. Sharma",
        emotion: "happy",
        intensity: 4,
        note: "Feeling much better after therapy",
        createdAt: new Date().toISOString(),
        logDate: new Date().toISOString()
      },
      {
        id: "2",
        clientId: "c2",
        clientName: "Mr. Patel",
        emotion: "anxious",
        intensity: 3,
        note: "Worried about upcoming treatment",
        createdAt: new Date().toISOString(),
        logDate: new Date().toISOString()
      }
    ]
  };

  const pieData = Object.entries(mockData.emotionDistribution).map(([emotion, count]) => ({
    name: emotion.charAt(0).toUpperCase() + emotion.slice(1),
    value: count,
    color: EMOTION_COLORS[emotion as keyof typeof EMOTION_COLORS]
  }));

  const getEmotionTrend = () => {
    const positive = mockData.emotionDistribution.happy + mockData.emotionDistribution.content;
    const negative = mockData.emotionDistribution.sad + mockData.emotionDistribution.angry + mockData.emotionDistribution.anxious;
    const positivePercent = ((positive / mockData.totalEntries) * 100).toFixed(1);
    
    return {
      trend: positive > negative ? "positive" : "negative",
      percentage: positivePercent
    };
  };

  const emotionTrend = getEmotionTrend();

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Entries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{mockData.totalEntries}</div>
            <p className="text-xs text-muted-foreground">
              From {mockData.clientsTracked} clients
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Average Intensity</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <div className="text-2xl font-bold">{mockData.averageIntensity.toFixed(1)}</div>
              <Progress value={(mockData.averageIntensity / 5) * 100} className="flex-1" />
            </div>
            <p className="text-xs text-muted-foreground mt-1">Scale: 1-5</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Emotional Trend</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              {emotionTrend.trend === "positive" ? (
                <TrendingUp className="w-5 h-5 text-green-500" />
              ) : (
                <TrendingDown className="w-5 h-5 text-red-500" />
              )}
              <div className="text-2xl font-bold">{emotionTrend.percentage}%</div>
            </div>
            <p className="text-xs text-muted-foreground">Positive emotions</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-blue-500" />
              <div className="text-2xl font-bold">{mockData.clientsTracked}</div>
            </div>
            <p className="text-xs text-muted-foreground">Clients with logs</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Charts */}
      <Tabs defaultValue="trends" className="w-full">
        <TabsList>
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="recent">Recent Entries</TabsTrigger>
        </TabsList>

        <TabsContent value="trends">
          <Card>
            <CardHeader>
              <CardTitle>Emotion Trends</CardTitle>
              <CardDescription>Track emotional patterns over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mockData.trendsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} />
                  <Line type="monotone" dataKey="neutral" stroke="#6b7280" strokeWidth={2} />
                  <Line type="monotone" dataKey="negative" stroke="#ef4444" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution">
          <Card>
            <CardHeader>
              <CardTitle>Emotion Distribution</CardTitle>
              <CardDescription>Breakdown of all logged emotions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>

                <div className="space-y-3">
                  {Object.entries(mockData.emotionDistribution).map(([emotion, count]) => (
                    <div key={emotion} className="flex items-center justify-between p-2 rounded hover:bg-muted/50">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full" 
                          style={{ backgroundColor: EMOTION_COLORS[emotion as keyof typeof EMOTION_COLORS] }}
                        />
                        <span className="capitalize font-medium">{emotion}</span>
                        {EMOTION_ICONS[emotion as keyof typeof EMOTION_ICONS]}
                      </div>
                      <Badge variant="secondary">{count}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="recent">
          <Card>
            <CardHeader>
              <CardTitle>Recent Emotion Entries</CardTitle>
              <CardDescription>Latest logged emotions from clients</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockData.recentEntries.map((entry) => (
                  <div key={entry.id} className="flex items-start gap-4 p-3 border rounded-lg">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ 
                        backgroundColor: EMOTION_COLORS[entry.emotion as keyof typeof EMOTION_COLORS] + "20",
                        color: EMOTION_COLORS[entry.emotion as keyof typeof EMOTION_COLORS]
                      }}
                    >
                      {EMOTION_ICONS[entry.emotion as keyof typeof EMOTION_ICONS]}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium">{entry.clientName}</h4>
                        <Badge variant="outline" className="capitalize">
                          {entry.emotion}
                        </Badge>
                      </div>
                      {entry.note && (
                        <p className="text-sm text-muted-foreground mt-1">{entry.note}</p>
                      )}
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>Intensity: {entry.intensity}/5</span>
                        <span>{format(new Date(entry.createdAt), "MMM dd, HH:mm")}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Action Buttons for Admin Roles */}
      {(role === "general_manager" || role === "administrator") && (
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter by District
              </Button>
              <Button variant="outline" size="sm">
                <Calendar className="w-4 h-4 mr-2" />
                Custom Date Range
              </Button>
              <Button variant="outline" size="sm">
                Export Report
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}