import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, TrendingDown, IndianRupee, Users, Building2,
  MapPin, Activity, Target, BarChart3, PieChart,
  Download, Calendar, Eye, Brain, Lightbulb, Trophy,
  AlertTriangle, Star, Clock
} from "lucide-react";
import { format } from "date-fns";

interface RevenueData {
  state: string;
  city: string;
  revenue: number;
  growth: number;
  clients: number;
  avgTicketSize: number;
}

interface ServiceMetric {
  service: string;
  revenue: number;
  utilization: number;
  profitMargin: number;
  growth: number;
  demand: 'high' | 'medium' | 'low';
}

interface MarketData {
  city: string;
  population: number;
  targetMarket: number;
  currentClients: number;
  penetration: number;
  potential: number;
  competition: 'high' | 'medium' | 'low';
}

export default function BusinessIntelligence() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("revenue");
  const [selectedPeriod, setSelectedPeriod] = useState("month");
  const [selectedState, setSelectedState] = useState("all");

  // Mock data
  const [revenueByLocation] = useState<RevenueData[]>([
    {
      state: "Karnataka",
      city: "Bengaluru",
      revenue: 4500000,
      growth: 23.5,
      clients: 145,
      avgTicketSize: 31034
    },
    {
      state: "Maharashtra",
      city: "Mumbai",
      revenue: 3800000,
      growth: 18.2,
      clients: 98,
      avgTicketSize: 38775
    },
    {
      state: "Tamil Nadu",
      city: "Chennai",
      revenue: 2200000,
      growth: 31.4,
      clients: 76,
      avgTicketSize: 28947
    },
    {
      state: "NCR",
      city: "Gurugram",
      revenue: 2800000,
      growth: 27.8,
      clients: 82,
      avgTicketSize: 34146
    },
    {
      state: "Telangana",
      city: "Hyderabad",
      revenue: 1900000,
      growth: 42.3,
      clients: 65,
      avgTicketSize: 29231
    }
  ]);

  const [serviceMetrics] = useState<ServiceMetric[]>([
    {
      service: "24x7 Nursing Care",
      revenue: 5200000,
      utilization: 92,
      profitMargin: 28,
      growth: 34.5,
      demand: "high"
    },
    {
      service: "Elder Care",
      revenue: 3800000,
      utilization: 85,
      profitMargin: 32,
      growth: 28.2,
      demand: "high"
    },
    {
      service: "Post-Surgery Care",
      revenue: 2100000,
      utilization: 78,
      profitMargin: 35,
      growth: 45.6,
      demand: "medium"
    },
    {
      service: "Physiotherapy",
      revenue: 1500000,
      utilization: 68,
      profitMargin: 42,
      growth: 22.3,
      demand: "medium"
    },
    {
      service: "ICU at Home",
      revenue: 900000,
      utilization: 45,
      profitMargin: 15,
      growth: 58.9,
      demand: "low"
    }
  ]);

  const [marketAnalysis] = useState<MarketData[]>([
    {
      city: "Bengaluru",
      population: 13600000,
      targetMarket: 340000,
      currentClients: 145,
      penetration: 0.04,
      potential: 339855,
      competition: "high"
    },
    {
      city: "Mumbai",
      population: 20700000,
      targetMarket: 517500,
      currentClients: 98,
      penetration: 0.02,
      potential: 517402,
      competition: "high"
    },
    {
      city: "Chennai",
      population: 11200000,
      targetMarket: 280000,
      currentClients: 76,
      penetration: 0.03,
      potential: 279924,
      competition: "medium"
    },
    {
      city: "Pune",
      population: 6400000,
      targetMarket: 160000,
      currentClients: 0,
      penetration: 0,
      potential: 160000,
      competition: "low"
    },
    {
      city: "Kochi",
      population: 2100000,
      targetMarket: 52500,
      currentClients: 0,
      penetration: 0,
      potential: 52500,
      competition: "low"
    }
  ]);

  const keyMetrics = {
    totalRevenue: 14200000,
    monthlyGrowth: 28.5,
    avgCAC: 8500, // Customer Acquisition Cost
    ltv: 180000, // Lifetime Value
    churnRate: 5.2,
    nps: 78, // Net Promoter Score
    operationalEfficiency: 82,
    staffUtilization: 87
  };

  const competitorAnalysis = [
    { name: "Portea Medical", marketShare: 35, strengths: "Brand, Network", rating: 4.2 },
    { name: "India Home Healthcare", marketShare: 18, strengths: "Technology", rating: 4.0 },
    { name: "Nightingales", marketShare: 12, strengths: "Quality", rating: 4.5 },
    { name: "PrimacyCare (Us)", marketShare: 8, strengths: "Local, Personal", rating: 4.6 },
    { name: "Others", marketShare: 27, strengths: "Various", rating: 3.8 }
  ];

  const demandForecast = [
    { month: "Jan 2025", predicted: 178, confidence: 85 },
    { month: "Feb 2025", predicted: 195, confidence: 82 },
    { month: "Mar 2025", predicted: 210, confidence: 78 },
    { month: "Apr 2025", predicted: 188, confidence: 75 },
    { month: "May 2025", predicted: 225, confidence: 72 },
    { month: "Jun 2025", predicted: 240, confidence: 68 }
  ];

  const aiInsights = [
    {
      type: "opportunity",
      title: "Pune Market Entry",
      description: "Low competition and high target market size makes Pune ideal for expansion",
      impact: "₹25L monthly revenue potential",
      confidence: 92
    },
    {
      type: "risk",
      title: "Chennai Staff Shortage",
      description: "Projected 30% staff shortage in Q1 2025 based on current growth",
      impact: "15 clients at risk",
      confidence: 78
    },
    {
      type: "optimization",
      title: "Service Bundle Opportunity",
      description: "Elder Care + Physiotherapy bundle can increase revenue by 18%",
      impact: "₹32L additional revenue",
      confidence: 85
    },
    {
      type: "trend",
      title: "Post-Surgery Demand Surge",
      description: "45% YoY growth in post-surgery care indicates market shift",
      impact: "Focus area for 2025",
      confidence: 88
    }
  ];

  const exportDashboard = () => {
    toast({
      title: "Dashboard Exported",
      description: "Business intelligence report has been exported to PDF"
    });
  };

  const generateForecast = () => {
    toast({
      title: "Forecast Generated",
      description: "AI-powered demand forecast updated with latest data"
    });
  };

  const runAnalytics = () => {
    toast({
      title: "Analytics Running",
      description: "Deep analytics processing started. Results in 2 minutes."
    });
  };

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getCompetitionColor = (competition: string) => {
    switch (competition) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'default';
      default: return 'outline';
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'opportunity': return <Lightbulb className="h-4 w-4 text-green-500" />;
      case 'risk': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'optimization': return <Target className="h-4 w-4 text-blue-500" />;
      case 'trend': return <TrendingUp className="h-4 w-4 text-purple-500" />;
      default: return <Brain className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <BarChart3 className="h-8 w-8 text-primary" />
            Business Intelligence Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Data-driven insights for strategic decision making
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod} data-testid="select-time-period">
            <SelectTrigger className="w-32" data-testid="trigger-time-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week" data-testid="option-week">This Week</SelectItem>
              <SelectItem value="month" data-testid="option-month">This Month</SelectItem>
              <SelectItem value="quarter" data-testid="option-quarter">This Quarter</SelectItem>
              <SelectItem value="year" data-testid="option-year">This Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={exportDashboard} data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button onClick={runAnalytics} data-testid="button-run-analytics">
            <Brain className="h-4 w-4 mr-2" />
            Run Analytics
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid gap-4 md:grid-cols-4" data-testid="metrics-overview">
        <Card data-testid="card-total-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-revenue">₹{(keyMetrics.totalRevenue / 100000).toFixed(1)}L</div>
            <div className="flex items-center text-xs text-green-500" data-testid="text-revenue-growth">
              <TrendingUp className="h-3 w-3 mr-1" />
              {keyMetrics.monthlyGrowth}% vs last month
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-ltv-cac-ratio">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">LTV:CAC Ratio</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-ltv-cac-ratio">{(keyMetrics.ltv / keyMetrics.avgCAC).toFixed(1)}x</div>
            <p className="text-xs text-muted-foreground">
              Healthy ratio (Target: {'>'}3x)
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-nps">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Promoter Score</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-nps-score">{keyMetrics.nps}</div>
            <p className="text-xs text-muted-foreground">
              Excellent ({'>'}70)
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-churn-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-churn-rate">{keyMetrics.churnRate}%</div>
            <div className="flex items-center text-xs text-green-500" data-testid="text-churn-improvement">
              <TrendingDown className="h-3 w-3 mr-1" />
              Improved from 6.8%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights Alert */}
      <Alert data-testid="alert-ai-insights">
        <Brain className="h-4 w-4" />
        <AlertTitle data-testid="title-ai-insights">AI-Powered Insights Available</AlertTitle>
        <AlertDescription data-testid="desc-ai-insights">
          4 new insights detected: 1 expansion opportunity in Pune, 1 risk alert for Chennai staffing, 
          and 2 service optimization recommendations. Review in the Insights tab.
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="revenue">Revenue Analytics</TabsTrigger>
          <TabsTrigger value="services">Service Analysis</TabsTrigger>
          <TabsTrigger value="market">Market Analysis</TabsTrigger>
          <TabsTrigger value="competition">Competition</TabsTrigger>
          <TabsTrigger value="forecast">Predictive</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue by Geography</CardTitle>
              <CardDescription>
                State and city-wise revenue distribution and growth
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>State</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Growth</TableHead>
                    <TableHead>Clients</TableHead>
                    <TableHead>Avg Ticket Size</TableHead>
                    <TableHead>Trend</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {revenueByLocation.map((location) => (
                    <TableRow key={location.city}>
                      <TableCell className="font-medium">{location.state}</TableCell>
                      <TableCell>{location.city}</TableCell>
                      <TableCell>₹{(location.revenue / 100000).toFixed(1)}L</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          {location.growth > 30 ? (
                            <TrendingUp className="h-4 w-4 text-green-500" />
                          ) : location.growth > 20 ? (
                            <TrendingUp className="h-4 w-4 text-blue-500" />
                          ) : (
                            <TrendingUp className="h-4 w-4 text-gray-500" />
                          )}
                          <span className={
                            location.growth > 30 ? "text-green-600 font-medium" :
                            location.growth > 20 ? "text-blue-600" : ""
                          }>
                            {location.growth}%
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>{location.clients}</TableCell>
                      <TableCell>₹{location.avgTicketSize.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="w-16 h-8">
                          {/* Placeholder for mini chart */}
                          <div className="flex items-end h-full gap-0.5">
                            {[40, 55, 45, 70, 80, 65, 90].map((height, i) => (
                              <div 
                                key={i}
                                className="flex-1 bg-primary opacity-60"
                                style={{ height: `${height}%` }}
                              />
                            ))}
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Revenue Heatmap */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Revenue Concentration Map</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-4 gap-2">
                    {["Bengaluru", "Mumbai", "Chennai", "Gurugram", "Hyderabad", 
                      "Pune", "Kolkata", "Ahmedabad", "Kochi", "Jaipur", 
                      "Lucknow", "Chandigarh"].map((city) => {
                      const revenue = revenueByLocation.find(l => l.city === city)?.revenue || 0;
                      const intensity = revenue > 4000000 ? "bg-green-500" :
                                       revenue > 2500000 ? "bg-green-400" :
                                       revenue > 1500000 ? "bg-yellow-400" :
                                       revenue > 0 ? "bg-yellow-300" : "bg-gray-200";
                      return (
                        <div 
                          key={city}
                          className={`p-2 text-center text-xs rounded ${intensity} ${
                            revenue > 2500000 ? "text-white" : "text-gray-700"
                          }`}
                        >
                          <div className="font-medium">{city}</div>
                          {revenue > 0 && (
                            <div>₹{(revenue / 100000).toFixed(0)}L</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Service Performance Analysis</CardTitle>
              <CardDescription>
                Revenue, utilization, and profitability by service type
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Service</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Utilization</TableHead>
                    <TableHead>Profit Margin</TableHead>
                    <TableHead>Growth</TableHead>
                    <TableHead>Demand</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {serviceMetrics.map((service) => (
                    <TableRow key={service.service}>
                      <TableCell className="font-medium">{service.service}</TableCell>
                      <TableCell>₹{(service.revenue / 100000).toFixed(1)}L</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={service.utilization} className="w-16" />
                          <span className="text-sm">{service.utilization}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={
                          service.profitMargin > 35 ? "text-green-600 font-medium" :
                          service.profitMargin > 25 ? "text-blue-600" : "text-gray-600"
                        }>
                          {service.profitMargin}%
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-4 w-4 text-green-500" />
                          <span>{service.growth}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getDemandColor(service.demand)}>
                          {service.demand}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Service Mix Chart */}
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Revenue Mix</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {serviceMetrics.map((service) => {
                        const percentage = (service.revenue / serviceMetrics.reduce((a, b) => a + b.revenue, 0)) * 100;
                        return (
                          <div key={service.service} className="flex items-center gap-2">
                            <div className="w-32 text-sm">{service.service}</div>
                            <div className="flex-1 bg-gray-200 rounded-full h-4">
                              <div 
                                className="bg-primary h-4 rounded-full"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{percentage.toFixed(0)}%</span>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Service Efficiency Matrix</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="p-4 bg-green-50 rounded">
                        <p className="text-xs text-muted-foreground">High Profit, High Growth</p>
                        <p className="font-medium text-green-600">Elder Care</p>
                        <p className="font-medium text-green-600">Post-Surgery</p>
                      </div>
                      <div className="p-4 bg-yellow-50 rounded">
                        <p className="text-xs text-muted-foreground">Low Profit, High Growth</p>
                        <p className="font-medium text-yellow-600">ICU at Home</p>
                      </div>
                      <div className="p-4 bg-blue-50 rounded">
                        <p className="text-xs text-muted-foreground">High Profit, Low Growth</p>
                        <p className="font-medium text-blue-600">Physiotherapy</p>
                      </div>
                      <div className="p-4 bg-gray-50 rounded">
                        <p className="text-xs text-muted-foreground">Low Profit, Low Growth</p>
                        <p className="text-sm text-gray-500">None</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="market" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Market Penetration Analysis</CardTitle>
              <CardDescription>
                Addressable market size and penetration by city
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>City</TableHead>
                    <TableHead>Population</TableHead>
                    <TableHead>Target Market</TableHead>
                    <TableHead>Current Clients</TableHead>
                    <TableHead>Penetration</TableHead>
                    <TableHead>Potential</TableHead>
                    <TableHead>Competition</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {marketAnalysis.map((market) => (
                    <TableRow key={market.city}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4" />
                          {market.city}
                        </div>
                      </TableCell>
                      <TableCell>{(market.population / 1000000).toFixed(1)}M</TableCell>
                      <TableCell>{market.targetMarket.toLocaleString()}</TableCell>
                      <TableCell>
                        {market.currentClients > 0 ? (
                          <span className="font-medium">{market.currentClients}</span>
                        ) : (
                          <Badge variant="secondary">Not entered</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={market.penetration * 100} className="w-16" />
                          <span className="text-sm">{(market.penetration * 100).toFixed(2)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-green-600 font-medium">
                        {market.potential.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getCompetitionColor(market.competition)}>
                          {market.competition}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Market Opportunity Score */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Market Opportunity Scoring</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {marketAnalysis
                      .filter(m => m.currentClients === 0)
                      .map((market) => {
                        const score = 
                          (market.targetMarket / 100000) * 
                          (market.competition === 'low' ? 3 : market.competition === 'medium' ? 2 : 1);
                        return (
                          <div key={market.city} className="flex items-center justify-between">
                            <div>
                              <p className="font-medium">{market.city}</p>
                              <p className="text-sm text-muted-foreground">
                                Target: {market.targetMarket.toLocaleString()} | Competition: {market.competition}
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-2xl font-bold text-green-600">{score.toFixed(0)}</div>
                              <p className="text-xs text-muted-foreground">Opportunity Score</p>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="competition" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Competitive Landscape</CardTitle>
              <CardDescription>
                Market share and competitor analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Market Share Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {competitorAnalysis.map((competitor) => (
                        <div key={competitor.name} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span className={competitor.name.includes("Us") ? "font-bold" : ""}>
                              {competitor.name}
                            </span>
                            <span className="font-medium">{competitor.marketShare}%</span>
                          </div>
                          <div className="bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full ${
                                competitor.name.includes("Us") ? "bg-primary" : "bg-gray-500"
                              }`}
                              style={{ width: `${competitor.marketShare}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Competitor Strengths</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Competitor</TableHead>
                          <TableHead>Strengths</TableHead>
                          <TableHead>Rating</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {competitorAnalysis.map((competitor) => (
                          <TableRow key={competitor.name}>
                            <TableCell className="font-medium">
                              {competitor.name}
                            </TableCell>
                            <TableCell>{competitor.strengths}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                                <span>{competitor.rating}</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
              </div>

              {/* Competitive Positioning */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Our Competitive Advantages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    <div className="p-3 bg-green-50 rounded text-center">
                      <Trophy className="h-6 w-6 text-green-600 mx-auto mb-1" />
                      <p className="text-sm font-medium">Best NPS</p>
                      <p className="text-xs text-muted-foreground">78 vs 65 avg</p>
                    </div>
                    <div className="p-3 bg-blue-50 rounded text-center">
                      <Clock className="h-6 w-6 text-blue-600 mx-auto mb-1" />
                      <p className="text-sm font-medium">Fastest Response</p>
                      <p className="text-xs text-muted-foreground">15 min avg</p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded text-center">
                      <Users className="h-6 w-6 text-purple-600 mx-auto mb-1" />
                      <p className="text-sm font-medium">Local Focus</p>
                      <p className="text-xs text-muted-foreground">Deep presence</p>
                    </div>
                    <div className="p-3 bg-orange-50 rounded text-center">
                      <Brain className="h-6 w-6 text-orange-600 mx-auto mb-1" />
                      <p className="text-sm font-medium">Tech-Enabled</p>
                      <p className="text-xs text-muted-foreground">AI insights</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="forecast" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Demand Forecasting</CardTitle>
              <CardDescription>
                AI-powered predictions for service demand
              </CardDescription>
              <Button className="mt-2" onClick={generateForecast}>
                <Brain className="h-4 w-4 mr-2" />
                Update Forecast
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Predicted Clients</TableHead>
                    <TableHead>Confidence</TableHead>
                    <TableHead>Trend</TableHead>
                    <TableHead>Key Factors</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {demandForecast.map((forecast) => (
                    <TableRow key={forecast.month}>
                      <TableCell className="font-medium">{forecast.month}</TableCell>
                      <TableCell>
                        <span className="text-lg font-bold">{forecast.predicted}</span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Progress value={forecast.confidence} className="w-16" />
                          <span className="text-sm">{forecast.confidence}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="w-20 h-8">
                          <div className="flex items-end h-full gap-0.5">
                            {[30, 40, 35, 50, 60, 65, forecast.predicted / 3].map((height, i) => (
                              <div 
                                key={i}
                                className="flex-1 bg-primary opacity-60"
                                style={{ height: `${Math.min(height, 100)}%` }}
                              />
                            ))}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        {forecast.month.includes("Mar") && <Badge variant="outline">Holi Impact</Badge>}
                        {forecast.month.includes("May") && <Badge variant="outline">Summer Peak</Badge>}
                        {forecast.month.includes("Jun") && <Badge variant="outline">Monsoon Start</Badge>}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Forecast Accuracy */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Forecast Model Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold">92%</p>
                      <p className="text-sm text-muted-foreground">Accuracy (Last 6 months)</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">±8</p>
                      <p className="text-sm text-muted-foreground">Average Deviation</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold">0.89</p>
                      <p className="text-sm text-muted-foreground">R² Score</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI-Generated Business Insights</CardTitle>
              <CardDescription>
                Machine learning powered recommendations and alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {aiInsights.map((insight, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-2">
                          {getInsightIcon(insight.type)}
                          <div>
                            <CardTitle className="text-base">{insight.title}</CardTitle>
                            <CardDescription className="mt-1">
                              {insight.description}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant="outline">
                          {insight.confidence}% confidence
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Activity className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">Impact: {insight.impact}</span>
                        </div>
                        <Button size="sm">
                          <Eye className="h-4 w-4 mr-1" />
                          View Details
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Action Recommendations */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Recommended Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-sm">Launch Pune operations by Feb 2025</span>
                      </div>
                      <Badge variant="default">High Priority</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                        <span className="text-sm">Hire 15 nurses in Chennai by Jan 2025</span>
                      </div>
                      <Badge variant="secondary">Medium Priority</Badge>
                    </div>
                    <div className="flex items-center justify-between p-2 border rounded">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-blue-500 rounded-full" />
                        <span className="text-sm">Launch Elder+Physio bundle package</span>
                      </div>
                      <Badge variant="outline">Low Priority</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}