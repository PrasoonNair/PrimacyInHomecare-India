import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useI18n } from "@/lib/i18n";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Brain,
  Activity,
  Heart
} from "lucide-react";

// Mock data for demonstration
const mockEmotionData = [
  { date: "2025-01-01", emotion: "happy", sentiment: "positive", intensity: 7 },
  { date: "2025-01-02", emotion: "neutral", sentiment: "neutral", intensity: 5 },
  { date: "2025-01-03", emotion: "anxious", sentiment: "negative", intensity: 6 },
  { date: "2025-01-04", emotion: "calm", sentiment: "positive", intensity: 8 },
  { date: "2025-01-05", emotion: "tired", sentiment: "neutral", intensity: 4 },
  { date: "2025-01-06", emotion: "happy", sentiment: "positive", intensity: 8 },
  { date: "2025-01-07", emotion: "very_happy", sentiment: "positive", intensity: 9 },
];

const emotionColors = {
  very_happy: "#22c55e",
  happy: "#84cc16", 
  neutral: "#6b7280",
  sad: "#f97316",
  very_sad: "#ef4444",
  anxious: "#eab308",
  stressed: "#dc2626",
  calm: "#3b82f6",
  energetic: "#8b5cf6",
  tired: "#64748b"
};

const sentimentColors = {
  positive: "#22c55e",
  neutral: "#6b7280", 
  negative: "#ef4444"
};

interface EmotionTrendsProps {
  clientId: string;
  data?: any[];
}

export function EmotionTrends({ clientId, data = mockEmotionData }: EmotionTrendsProps) {
  const { t } = useI18n();

  // Process data for charts
  const weeklyTrend = data.map(entry => ({
    date: new Date(entry.date).toLocaleDateString('en-US', { weekday: 'short' }),
    intensity: entry.intensity,
    sentiment: entry.sentiment
  }));

  const emotionDistribution = Object.entries(
    data.reduce((acc, entry) => {
      acc[entry.emotion] = (acc[entry.emotion] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([emotion, count]) => ({
    emotion,
    count: count as number,
    fill: emotionColors[emotion as keyof typeof emotionColors] || "#6b7280"
  }));

  const sentimentDistribution = Object.entries(
    data.reduce((acc, entry) => {
      acc[entry.sentiment] = (acc[entry.sentiment] || 0) + 1;
      return acc;
    }, {} as Record<string, number>)
  ).map(([sentiment, count]) => ({
    sentiment,
    count: count as number,
    fill: sentimentColors[sentiment as keyof typeof sentimentColors]
  }));

  // Calculate insights
  const averageIntensity = data.reduce((sum, entry) => sum + entry.intensity, 0) / data.length;
  const positivePercentage = Math.round((sentimentDistribution.find(s => s.sentiment === 'positive')?.count || 0) / data.length * 100);
  const mostCommonEmotion = emotionDistribution.sort((a, b) => (b.count as number) - (a.count as number))[0]?.emotion;
  
  const currentTrend = (() => {
    if (data.length < 2) return 'stable';
    const recent = data.slice(-3).map(d => d.intensity);
    const average = recent.reduce((a, b) => a + b, 0) / recent.length;
    const earlier = data.slice(-6, -3).map(d => d.intensity);
    const earlierAverage = earlier.length > 0 ? earlier.reduce((a, b) => a + b, 0) / earlier.length : average;
    
    if (average > earlierAverage + 0.5) return 'improving';
    if (average < earlierAverage - 0.5) return 'declining';
    return 'stable';
  })();

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('averageIntensity')}</p>
                <p className="text-2xl font-bold">{averageIntensity.toFixed(1)}/10</p>
              </div>
              <Activity className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('positiveVibes')}</p>
                <p className="text-2xl font-bold">{positivePercentage}%</p>
              </div>
              <Heart className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('mostCommonEmotion')}</p>
                <p className="text-lg font-semibold">{t(mostCommonEmotion) || mostCommonEmotion}</p>
              </div>
              <Brain className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">{t('trend')}</p>
                <p className="text-lg font-semibold flex items-center gap-1">
                  {currentTrend === 'improving' && <TrendingUp className="w-4 h-4 text-green-500" />}
                  {currentTrend === 'declining' && <TrendingDown className="w-4 h-4 text-red-500" />}
                  {t(currentTrend)}
                </p>
              </div>
              <Calendar className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Intensity Trend */}
      <Card>
        <CardHeader>
          <CardTitle>{t('weeklyEmotionIntensity')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={weeklyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[1, 10]} />
              <Tooltip />
              <Line 
                type="monotone" 
                dataKey="intensity" 
                stroke="#3b82f6" 
                strokeWidth={3}
                dot={{ fill: "#3b82f6", strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Emotion and Sentiment Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t('emotionDistribution')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={emotionDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="emotion" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={100}
                />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('sentimentOverview')}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={sentimentDistribution}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="count"
                  label={({ sentiment, count }) => `${t(sentiment)}: ${count}`}
                >
                  {sentimentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Insights and Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>{t('emotionalInsights')}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
              <div>
                <p className="font-medium">{t('patternAnalysis')}</p>
                <p className="text-sm text-gray-600">
                  Your most common emotion is {t(mostCommonEmotion || '')} with {positivePercentage}% positive sentiment
                </p>
              </div>
            </div>

            {currentTrend === 'improving' && (
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-green-600">{t('positiveProgress')}</p>
                  <p className="text-sm text-gray-600">{t('improvingTrendMessage')}</p>
                </div>
              </div>
            )}

            {currentTrend === 'declining' && (
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                <div>
                  <p className="font-medium text-orange-600">{t('needsAttention')}</p>
                  <p className="text-sm text-gray-600">{t('decliningTrendMessage')}</p>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
              <div>
                <p className="font-medium">{t('recommendation')}</p>
                <p className="text-sm text-gray-600">
                  {t('emotionTrackingRecommendation')}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default EmotionTrends;