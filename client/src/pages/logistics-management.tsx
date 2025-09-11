import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Truck, Navigation, MapPin, Clock, AlertTriangle, 
  Users, Calendar, CloudRain, Sun, Activity, Car,
  Bus, Train, Bike, Route, Map, Package, Home
} from "lucide-react";
import { format } from "date-fns";

interface Route {
  id: string;
  caregiver: string;
  clients: number;
  distance: string;
  estimatedTime: string;
  transportMode: string;
  status: 'on-time' | 'delayed' | 'completed';
  startTime: string;
  area: string;
}

interface TrafficUpdate {
  area: string;
  severity: 'low' | 'medium' | 'high';
  reason: string;
  alternateRoute: string;
  delay: string;
}

export default function LogisticsManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("routes");
  const [optimizingRoutes, setOptimizingRoutes] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [selectedArea, setSelectedArea] = useState("all");

  // Mock data
  const [routes] = useState<Route[]>([
    {
      id: "R001",
      caregiver: "Priya Sharma",
      clients: 4,
      distance: "12.5 km",
      estimatedTime: "3 hours",
      transportMode: "Two-wheeler",
      status: "on-time",
      startTime: "09:00 AM",
      area: "Koramangala"
    },
    {
      id: "R002",
      caregiver: "Rajesh Kumar",
      clients: 3,
      distance: "8.2 km",
      estimatedTime: "2.5 hours",
      transportMode: "Public Transport",
      status: "delayed",
      startTime: "08:30 AM",
      area: "Indiranagar"
    },
    {
      id: "R003",
      caregiver: "Fatima Khan",
      clients: 5,
      distance: "15.8 km",
      estimatedTime: "4 hours",
      transportMode: "Auto-rickshaw",
      status: "on-time",
      startTime: "10:00 AM",
      area: "Whitefield"
    }
  ]);

  const [trafficUpdates] = useState<TrafficUpdate[]>([
    {
      area: "Silk Board",
      severity: "high",
      reason: "Heavy traffic congestion",
      alternateRoute: "Via Sarjapur Road",
      delay: "30-45 mins"
    },
    {
      area: "MG Road",
      severity: "medium",
      reason: "Metro construction",
      alternateRoute: "Via Residency Road",
      delay: "15-20 mins"
    },
    {
      area: "Hebbal Flyover",
      severity: "high",
      reason: "Peak hour traffic",
      alternateRoute: "Via Outer Ring Road",
      delay: "25-30 mins"
    }
  ]);

  const transportOptions = [
    { mode: "Company Vehicle", available: 3, costPerKm: 15 },
    { mode: "Two-wheeler", available: 8, costPerKm: 5 },
    { mode: "Auto-rickshaw", available: "On-demand", costPerKm: 12 },
    { mode: "Public Transport", available: "Always", costPerKm: 2 },
    { mode: "Cab Service", available: "On-demand", costPerKm: 18 }
  ];

  const areaWiseClusters = [
    { area: "Koramangala", staff: 12, clients: 45, avgDistance: "3.2 km" },
    { area: "Indiranagar", staff: 8, clients: 32, avgDistance: "2.8 km" },
    { area: "Whitefield", staff: 15, clients: 58, avgDistance: "4.5 km" },
    { area: "Jayanagar", staff: 10, clients: 38, avgDistance: "3.0 km" },
    { area: "HSR Layout", staff: 9, clients: 35, avgDistance: "2.5 km" }
  ];

  const festivalSchedule = [
    { festival: "Diwali", date: "2024-11-01", impact: "High", staffAvailability: "60%" },
    { festival: "Christmas", date: "2024-12-25", impact: "Medium", staffAvailability: "75%" },
    { festival: "Pongal", date: "2025-01-14", impact: "Medium", staffAvailability: "70%" },
    { festival: "Holi", date: "2025-03-14", impact: "Low", staffAvailability: "85%" }
  ];

  const monsoonPlanning = {
    activePeriod: "June - September",
    backupTransport: "Additional auto-rickshaws on standby",
    emergencyKits: "Raincoats and umbrellas for all field staff",
    contingencyRoutes: 12,
    waterloggedAreas: ["BTM Layout", "Marathahalli", "Bellandur"]
  };

  const optimizeRoutes = () => {
    setOptimizingRoutes(true);
    setTimeout(() => {
      setOptimizingRoutes(false);
      toast({
        title: "Routes Optimized",
        description: "Saved 23% travel time and ₹1,250 in transportation costs"
      });
    }, 2000);
  };

  const sendTrafficAlert = (area: string) => {
    toast({
      title: "Traffic Alert Sent",
      description: `All caregivers in ${area} have been notified about traffic conditions`
    });
  };

  const updateTransportMode = (routeId: string) => {
    toast({
      title: "Transport Updated",
      description: "Alternative transport has been arranged for the caregiver"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-time': return 'default';
      case 'delayed': return 'destructive';
      case 'completed': return 'secondary';
      default: return 'outline';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'default';
      default: return 'outline';
    }
  };

  const weatherCondition = {
    current: "Partly Cloudy",
    temperature: "28°C",
    humidity: "65%",
    forecast: "Light rain expected in evening"
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Truck className="h-8 w-8 text-primary" />
            Logistics Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Route optimization and transportation management for field staff
          </p>
        </div>
        <Button onClick={optimizeRoutes} disabled={optimizingRoutes}>
          <Route className="h-4 w-4 mr-2" />
          {optimizingRoutes ? "Optimizing..." : "Optimize Routes"}
        </Button>
      </div>

      {/* Logistics Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Routes</CardTitle>
            <Navigation className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">3 delayed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Field Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">54</div>
            <p className="text-xs text-muted-foreground">On duty today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Distance</CardTitle>
            <Map className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">342 km</div>
            <p className="text-xs text-muted-foreground">Today's coverage</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Time/Visit</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">45 min</div>
            <p className="text-xs text-muted-foreground">Including travel</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Transport Cost</CardTitle>
            <Car className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹4,250</div>
            <p className="text-xs text-muted-foreground">Today's expense</p>
          </CardContent>
        </Card>
      </div>

      {/* Weather Alert */}
      <Alert>
        <CloudRain className="h-4 w-4" />
        <AlertTitle>Weather Update</AlertTitle>
        <AlertDescription>
          <div className="flex justify-between items-center">
            <span>{weatherCondition.forecast}. Temperature: {weatherCondition.temperature}, Humidity: {weatherCondition.humidity}</span>
            <Badge variant="secondary">Monsoon Contingency Active</Badge>
          </div>
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="routes">Active Routes</TabsTrigger>
          <TabsTrigger value="traffic">Traffic Updates</TabsTrigger>
          <TabsTrigger value="transport">Transport</TabsTrigger>
          <TabsTrigger value="clustering">Area Clusters</TabsTrigger>
          <TabsTrigger value="festival">Festival Planning</TabsTrigger>
          <TabsTrigger value="monsoon">Monsoon Plan</TabsTrigger>
        </TabsList>

        <TabsContent value="routes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Today's Routes</CardTitle>
              <CardDescription>
                Real-time tracking of caregiver routes and visits
              </CardDescription>
              <div className="flex gap-2 mt-4">
                <Input 
                  type="date" 
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-48"
                />
                <Select value={selectedArea} onValueChange={setSelectedArea}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select area" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Areas</SelectItem>
                    <SelectItem value="koramangala">Koramangala</SelectItem>
                    <SelectItem value="indiranagar">Indiranagar</SelectItem>
                    <SelectItem value="whitefield">Whitefield</SelectItem>
                    <SelectItem value="jayanagar">Jayanagar</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Route ID</TableHead>
                    <TableHead>Caregiver</TableHead>
                    <TableHead>Area</TableHead>
                    <TableHead>Clients</TableHead>
                    <TableHead>Distance</TableHead>
                    <TableHead>Time</TableHead>
                    <TableHead>Transport</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {routes.map((route) => (
                    <TableRow key={route.id}>
                      <TableCell className="font-medium">{route.id}</TableCell>
                      <TableCell>{route.caregiver}</TableCell>
                      <TableCell>{route.area}</TableCell>
                      <TableCell>{route.clients}</TableCell>
                      <TableCell>{route.distance}</TableCell>
                      <TableCell>{route.estimatedTime}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{route.transportMode}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(route.status)}>
                          {route.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost">
                            <Navigation className="h-4 w-4" />
                          </Button>
                          <Button 
                            size="sm" 
                            variant="ghost"
                            onClick={() => updateTransportMode(route.id)}
                          >
                            <Car className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Route Map Placeholder */}
              <div className="mt-4 p-8 bg-muted rounded-lg text-center">
                <Map className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">
                  Interactive route map would be displayed here with real-time tracking
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traffic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Live Traffic Updates</CardTitle>
              <CardDescription>
                Real-time traffic conditions affecting service areas
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {trafficUpdates.map((update, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{update.area}</CardTitle>
                          <CardDescription>{update.reason}</CardDescription>
                        </div>
                        <Badge variant={getSeverityColor(update.severity)}>
                          {update.severity} impact
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-orange-500" />
                          <span className="text-sm">Expected delay: {update.delay}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Route className="h-4 w-4 text-blue-500" />
                          <span className="text-sm">Alternate route: {update.alternateRoute}</span>
                        </div>
                        <Button 
                          size="sm" 
                          className="mt-2"
                          onClick={() => sendTrafficAlert(update.area)}
                        >
                          Alert Field Staff
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Traffic Heat Map */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Traffic Intensity Map</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-5 gap-2">
                    {["Koramangala", "Indiranagar", "Whitefield", "Jayanagar", "HSR Layout", 
                      "BTM Layout", "Electronic City", "Marathahalli", "Bellandur", "Sarjapur"].map((area) => (
                      <div 
                        key={area}
                        className={`p-2 text-center text-xs rounded ${
                          ["Whitefield", "Electronic City"].includes(area) 
                            ? "bg-red-100 text-red-700"
                            : ["Koramangala", "Marathahalli"].includes(area)
                            ? "bg-yellow-100 text-yellow-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {area}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transport" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transport Management</CardTitle>
              <CardDescription>
                Available transport options and cost analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {transportOptions.map((option) => (
                  <Card key={option.mode}>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-base">{option.mode}</CardTitle>
                        {option.mode === "Two-wheeler" && <Bike className="h-5 w-5" />}
                        {option.mode === "Public Transport" && <Bus className="h-5 w-5" />}
                        {option.mode === "Company Vehicle" && <Truck className="h-5 w-5" />}
                        {option.mode === "Auto-rickshaw" && <Car className="h-5 w-5" />}
                        {option.mode === "Cab Service" && <Car className="h-5 w-5" />}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Available:</span>
                          <span className="font-medium">{option.available}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Cost per km:</span>
                          <span className="font-medium">₹{option.costPerKm}</span>
                        </div>
                        <Button size="sm" className="w-full mt-2" variant="outline">
                          Book Transport
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Transport Cost Analysis */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Monthly Transport Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Distance Covered:</span>
                      <span className="font-semibold">8,456 km</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Total Transport Cost:</span>
                      <span className="font-semibold">₹1,23,450</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Average Cost per Visit:</span>
                      <span className="font-semibold">₹85</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Cost Saved (vs Cab only):</span>
                      <span className="font-semibold text-green-600">₹45,230 (27%)</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="clustering" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Area-wise Service Clusters</CardTitle>
              <CardDescription>
                Optimize service delivery by geographical clustering
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Area</TableHead>
                    <TableHead>Staff Assigned</TableHead>
                    <TableHead>Active Clients</TableHead>
                    <TableHead>Avg Distance</TableHead>
                    <TableHead>Efficiency</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {areaWiseClusters.map((cluster) => {
                    const efficiency = Math.round((cluster.clients / cluster.staff) * 10);
                    return (
                      <TableRow key={cluster.area}>
                        <TableCell className="font-medium">{cluster.area}</TableCell>
                        <TableCell>{cluster.staff}</TableCell>
                        <TableCell>{cluster.clients}</TableCell>
                        <TableCell>{cluster.avgDistance}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Progress value={efficiency * 10} className="w-16" />
                            <span className="text-sm">{efficiency}/10</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">Optimize</Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Cluster Recommendations */}
              <Alert className="mt-4">
                <Activity className="h-4 w-4" />
                <AlertTitle>Optimization Suggestion</AlertTitle>
                <AlertDescription>
                  Consider reassigning 2 staff from Whitefield to Koramangala for better client-to-staff ratio. 
                  This could reduce average travel time by 18%.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="festival" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Festival Season Planning</CardTitle>
              <CardDescription>
                Staff scheduling and service continuity during festivals
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Festival</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Impact Level</TableHead>
                    <TableHead>Staff Availability</TableHead>
                    <TableHead>Contingency Plan</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {festivalSchedule.map((festival) => (
                    <TableRow key={festival.festival}>
                      <TableCell className="font-medium">{festival.festival}</TableCell>
                      <TableCell>{format(new Date(festival.date), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant={
                          festival.impact === "High" ? "destructive" :
                          festival.impact === "Medium" ? "secondary" : "default"
                        }>
                          {festival.impact}
                        </Badge>
                      </TableCell>
                      <TableCell>{festival.staffAvailability}</TableCell>
                      <TableCell>
                        <Badge variant="outline">Backup staff arranged</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">View Plan</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Festival Preparation Checklist */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Festival Preparation Checklist</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Advance leave planning completed</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Backup staff identified and trained</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm">Client communication pending for 12 families</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Festival bonus calculation completed</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monsoon" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Monsoon Contingency Plan</CardTitle>
              <CardDescription>
                Service continuity during monsoon season
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Active Period</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{monsoonPlanning.activePeriod}</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Enhanced logistics support active
                    </p>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Backup Transport</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{monsoonPlanning.backupTransport}</p>
                    <Badge className="mt-2" variant="secondary">Ready</Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Emergency Kits</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm">{monsoonPlanning.emergencyKits}</p>
                    <Badge className="mt-2" variant="default">Distributed</Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Contingency Routes</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-2xl font-bold">{monsoonPlanning.contingencyRoutes}</p>
                    <p className="text-sm text-muted-foreground">Alternative routes mapped</p>
                  </CardContent>
                </Card>
              </div>

              {/* Waterlogged Areas Alert */}
              <Alert className="mt-4" variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Waterlogged Areas</AlertTitle>
                <AlertDescription>
                  <div className="mt-2">
                    <p className="mb-2">Avoid or use alternative routes for:</p>
                    <div className="flex gap-2">
                      {monsoonPlanning.waterloggedAreas.map((area) => (
                        <Badge key={area} variant="destructive">{area}</Badge>
                      ))}
                    </div>
                  </div>
                </AlertDescription>
              </Alert>

              {/* Monsoon Preparedness Checklist */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Monsoon Preparedness Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Raincoats & Umbrellas</span>
                      <Badge variant="default">100% Distributed</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Waterproof Bags for Equipment</span>
                      <Badge variant="default">Ready</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Emergency Transport Contracts</span>
                      <Badge variant="default">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Staff Training on Monsoon Protocols</span>
                      <Badge variant="secondary">85% Complete</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Client Advisory Sent</span>
                      <Badge variant="default">Completed</Badge>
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