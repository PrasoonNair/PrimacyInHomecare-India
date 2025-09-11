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
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Heart, Utensils, Calendar, Users, UserCheck, 
  Leaf, Moon, Star, Sun, Shield, Home,
  Bell, Info, Globe, Book, Flower, Sparkles
} from "lucide-react";
import { format } from "date-fns";

interface ClientPreference {
  id: string;
  clientName: string;
  dietary: string[];
  religious: string;
  caregiverGender: string;
  languages: string[];
  familyInvolvement: string;
  traditionalMedicine: string[];
  festivals: string[];
  specialRequirements: string;
}

interface Festival {
  name: string;
  date: string;
  type: string;
  community: string;
  impact: 'high' | 'medium' | 'low';
  staffAvailability: string;
}

export default function CulturalPreferences() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("dietary");
  const [selectedClient, setSelectedClient] = useState<string>("");

  // Mock data
  const [clientPreferences] = useState<ClientPreference[]>([
    {
      id: "C001",
      clientName: "Rajesh Sharma",
      dietary: ["Vegetarian", "No Onion/Garlic"],
      religious: "Hindu",
      caregiverGender: "Any",
      languages: ["Hindi", "English"],
      familyInvolvement: "High",
      traditionalMedicine: ["Ayurveda"],
      festivals: ["Diwali", "Holi", "Navratri"],
      specialRequirements: "Prefers morning prayers, sacred thread considerations"
    },
    {
      id: "C002",
      clientName: "Fatima Ahmed",
      dietary: ["Halal", "No Pork"],
      religious: "Muslim",
      caregiverGender: "Female",
      languages: ["Urdu", "Hindi", "English"],
      familyInvolvement: "Moderate",
      traditionalMedicine: ["Unani"],
      festivals: ["Eid", "Ramadan"],
      specialRequirements: "Prayer times accommodation, Quran recitation preferred"
    },
    {
      id: "C003",
      clientName: "Mary D'Souza",
      dietary: ["Non-Vegetarian", "No Beef"],
      religious: "Christian",
      caregiverGender: "Female",
      languages: ["English", "Konkani"],
      familyInvolvement: "High",
      traditionalMedicine: ["Allopathy"],
      festivals: ["Christmas", "Easter"],
      specialRequirements: "Sunday church service assistance"
    }
  ]);

  const [upcomingFestivals] = useState<Festival[]>([
    {
      name: "Diwali",
      date: "2024-11-01",
      type: "Major",
      community: "Hindu",
      impact: "high",
      staffAvailability: "60%"
    },
    {
      name: "Christmas",
      date: "2024-12-25",
      type: "Major",
      community: "Christian",
      impact: "medium",
      staffAvailability: "75%"
    },
    {
      name: "Eid ul-Fitr",
      date: "2025-03-30",
      type: "Major",
      community: "Muslim",
      impact: "high",
      staffAvailability: "65%"
    },
    {
      name: "Pongal",
      date: "2025-01-14",
      type: "Regional",
      community: "Tamil",
      impact: "medium",
      staffAvailability: "70%"
    },
    {
      name: "Baisakhi",
      date: "2025-04-13",
      type: "Regional",
      community: "Sikh/Punjabi",
      impact: "low",
      staffAvailability: "85%"
    }
  ]);

  const dietaryOptions = [
    { value: "vegetarian", label: "Vegetarian", icon: "🥬" },
    { value: "non-vegetarian", label: "Non-Vegetarian", icon: "🍖" },
    { value: "vegan", label: "Vegan", icon: "🌱" },
    { value: "jain", label: "Jain", icon: "☸️" },
    { value: "halal", label: "Halal", icon: "☪️" },
    { value: "kosher", label: "Kosher", icon: "✡️" },
    { value: "sattvic", label: "Sattvic", icon: "🕉️" },
    { value: "eggetarian", label: "Eggetarian", icon: "🥚" }
  ];

  const religiousConsiderations = [
    "Prayer time accommodation",
    "Religious dietary laws",
    "Festival observance",
    "Sacred symbols/items respect",
    "Religious text reading",
    "Worship assistance",
    "Fasting support",
    "Religious leader visits"
  ];

  const traditionalMedicines = [
    { name: "Ayurveda", description: "Ancient Indian medicine system", practitioners: 45 },
    { name: "Homeopathy", description: "Alternative medicine system", practitioners: 32 },
    { name: "Unani", description: "Perso-Arabic traditional medicine", practitioners: 18 },
    { name: "Siddha", description: "Tamil traditional medicine", practitioners: 12 },
    { name: "Naturopathy", description: "Natural healing system", practitioners: 25 },
    { name: "Yoga Therapy", description: "Therapeutic yoga practices", practitioners: 38 }
  ];

  const languagePreferences = [
    { language: "Hindi", percentage: 45 },
    { language: "English", percentage: 35 },
    { language: "Tamil", percentage: 25 },
    { language: "Telugu", percentage: 20 },
    { language: "Kannada", percentage: 18 },
    { language: "Malayalam", percentage: 15 },
    { language: "Marathi", percentage: 12 },
    { language: "Bengali", percentage: 10 },
    { language: "Gujarati", percentage: 8 },
    { language: "Punjabi", percentage: 6 }
  ];

  const familyInvolvementLevels = [
    { level: "High", description: "Family involved in all decisions", percentage: 65 },
    { level: "Moderate", description: "Family consulted for major decisions", percentage: 25 },
    { level: "Low", description: "Minimal family involvement", percentage: 10 }
  ];

  const savePreferences = () => {
    toast({
      title: "Preferences Saved",
      description: "Cultural and dietary preferences have been updated successfully"
    });
  };

  const scheduleTraditionalHealer = () => {
    toast({
      title: "Appointment Scheduled",
      description: "Traditional medicine practitioner visit has been scheduled"
    });
  };

  const updateFestivalRoster = () => {
    toast({
      title: "Roster Updated",
      description: "Staff roster has been adjusted for upcoming festivals"
    });
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'default';
      default: return 'outline';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            Cultural Preferences Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Respect cultural diversity and personal preferences in care delivery
          </p>
        </div>
        <Button onClick={savePreferences}>
          <Shield className="h-4 w-4 mr-2" />
          Save All Preferences
        </Button>
      </div>

      {/* Cultural Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Dietary Types</CardTitle>
            <Utensils className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Categories tracked</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Languages</CardTitle>
            <Globe className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">15</div>
            <p className="text-xs text-muted-foreground">Supported languages</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Festivals</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">Annual observances</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98%</div>
            <p className="text-xs text-muted-foreground">Preference adherence</p>
          </CardContent>
        </Card>
      </div>

      {/* Festival Alert */}
      <Alert>
        <Calendar className="h-4 w-4" />
        <AlertTitle>Upcoming Festival: Diwali (Nov 1, 2024)</AlertTitle>
        <AlertDescription>
          Staff availability will be at 60%. Ensure adequate coverage for Hindu clients who may have special requirements during this period.
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="dietary">Dietary</TabsTrigger>
          <TabsTrigger value="religious">Religious</TabsTrigger>
          <TabsTrigger value="language">Language</TabsTrigger>
          <TabsTrigger value="caregiver">Caregiver</TabsTrigger>
          <TabsTrigger value="traditional">Traditional</TabsTrigger>
          <TabsTrigger value="festivals">Festivals</TabsTrigger>
        </TabsList>

        <TabsContent value="dietary" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Dietary Preferences Management</CardTitle>
              <CardDescription>
                Configure dietary restrictions and food preferences for each client
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Client Selection */}
                <div>
                  <Label>Select Client</Label>
                  <Select value={selectedClient} onValueChange={setSelectedClient}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clientPreferences.map((client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.clientName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Dietary Options Grid */}
                <div>
                  <Label className="mb-3 block">Dietary Categories</Label>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {dietaryOptions.map((option) => (
                      <Card key={option.value} className="cursor-pointer hover:bg-accent">
                        <CardContent className="p-4">
                          <div className="flex items-center gap-3">
                            <span className="text-2xl">{option.icon}</span>
                            <div>
                              <p className="font-medium">{option.label}</p>
                              <Checkbox className="mt-1" />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Specific Restrictions */}
                <div>
                  <Label>Specific Restrictions</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {["No Onion/Garlic", "No Root Vegetables", "No Beef", "No Pork", 
                      "Lactose Intolerant", "Gluten Free", "Diabetic Diet", "Low Sodium"].map((restriction) => (
                      <div key={restriction} className="flex items-center space-x-2">
                        <Checkbox id={restriction} />
                        <label htmlFor={restriction} className="text-sm">{restriction}</label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Meal Timing Preferences */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Meal Timing Preferences</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <Label>Breakfast</Label>
                        <Input type="time" defaultValue="08:00" className="w-32" />
                      </div>
                      <div className="flex justify-between items-center">
                        <Label>Lunch</Label>
                        <Input type="time" defaultValue="13:00" className="w-32" />
                      </div>
                      <div className="flex justify-between items-center">
                        <Label>Dinner</Label>
                        <Input type="time" defaultValue="19:30" className="w-32" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="religious" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Religious & Spiritual Preferences</CardTitle>
              <CardDescription>
                Ensure care respects religious beliefs and practices
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Religion Selection */}
                <div>
                  <Label>Primary Religion/Faith</Label>
                  <RadioGroup defaultValue="hindu" className="mt-2">
                    <div className="grid grid-cols-2 gap-4">
                      {["Hindu", "Muslim", "Christian", "Sikh", "Buddhist", "Jain", "Parsi", "Jewish", "Other", "None"].map((religion) => (
                        <div key={religion} className="flex items-center space-x-2">
                          <RadioGroupItem value={religion.toLowerCase()} id={religion} />
                          <Label htmlFor={religion}>{religion}</Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                {/* Religious Considerations */}
                <div>
                  <Label className="mb-3 block">Religious Considerations</Label>
                  <div className="space-y-2">
                    {religiousConsiderations.map((consideration) => (
                      <div key={consideration} className="flex items-center justify-between p-3 border rounded">
                        <div className="flex items-center gap-2">
                          <Checkbox />
                          <span className="text-sm">{consideration}</span>
                        </div>
                        <Badge variant="outline">Important</Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Prayer Schedule */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Prayer/Worship Schedule</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Morning Prayer</span>
                        <div className="flex items-center gap-2">
                          <Switch />
                          <Input type="time" className="w-24" defaultValue="06:00" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Evening Prayer</span>
                        <div className="flex items-center gap-2">
                          <Switch />
                          <Input type="time" className="w-24" defaultValue="18:00" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Special Day Worship</span>
                        <Select>
                          <SelectTrigger className="w-32">
                            <SelectValue placeholder="Select day" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="friday">Friday</SelectItem>
                            <SelectItem value="saturday">Saturday</SelectItem>
                            <SelectItem value="sunday">Sunday</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="language" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Language Preferences</CardTitle>
              <CardDescription>
                Communication language preferences for clients and families
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {/* Language Distribution */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Client Language Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {languagePreferences.map((lang) => (
                        <div key={lang.language} className="flex items-center justify-between">
                          <span className="text-sm">{lang.language}</span>
                          <div className="flex items-center gap-2">
                            <div className="w-24 bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-primary h-2 rounded-full"
                                style={{ width: `${lang.percentage}%` }}
                              />
                            </div>
                            <span className="text-sm font-medium">{lang.percentage}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Individual Preferences */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Set Client Languages</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <Label>Primary Language</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select primary language" />
                          </SelectTrigger>
                          <SelectContent>
                            {languagePreferences.map((lang) => (
                              <SelectItem key={lang.language} value={lang.language.toLowerCase()}>
                                {lang.language}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Secondary Languages</Label>
                        <div className="grid grid-cols-2 gap-2 mt-2">
                          {languagePreferences.slice(0, 6).map((lang) => (
                            <div key={lang.language} className="flex items-center space-x-2">
                              <Checkbox />
                              <label className="text-sm">{lang.language}</label>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <Label>Written Communication</Label>
                        <RadioGroup defaultValue="english">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="english" id="eng" />
                            <Label htmlFor="eng">English</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="regional" id="reg" />
                            <Label htmlFor="reg">Regional Language</Label>
                          </div>
                        </RadioGroup>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Staff Language Matching */}
              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Language Matching</AlertTitle>
                <AlertDescription>
                  85% of our caregivers speak at least 2 languages. We automatically match caregivers based on client language preferences.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="caregiver" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Caregiver Preferences</CardTitle>
              <CardDescription>
                Gender and personal preferences for caregiver assignment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Gender Preference */}
                <div>
                  <Label>Caregiver Gender Preference</Label>
                  <RadioGroup defaultValue="any" className="mt-2">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="male" id="male" />
                      <Label htmlFor="male">Male Only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="female" id="female" />
                      <Label htmlFor="female">Female Only</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="any" id="any" />
                      <Label htmlFor="any">No Preference</Label>
                    </div>
                  </RadioGroup>
                </div>

                {/* Age Preference */}
                <div>
                  <Label>Caregiver Age Preference</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select age range" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any Age</SelectItem>
                      <SelectItem value="20-30">20-30 years</SelectItem>
                      <SelectItem value="30-40">30-40 years</SelectItem>
                      <SelectItem value="40-50">40-50 years</SelectItem>
                      <SelectItem value="50+">50+ years</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Family Involvement */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Family Involvement Level</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <RadioGroup defaultValue="high">
                      {familyInvolvementLevels.map((level) => (
                        <div key={level.level} className="flex items-start space-x-2 mb-3">
                          <RadioGroupItem value={level.level.toLowerCase()} id={level.level} />
                          <div>
                            <Label htmlFor={level.level}>{level.level}</Label>
                            <p className="text-sm text-muted-foreground">{level.description}</p>
                          </div>
                        </div>
                      ))}
                    </RadioGroup>
                  </CardContent>
                </Card>

                {/* Special Requirements */}
                <div>
                  <Label>Special Requirements</Label>
                  <Textarea 
                    placeholder="Any specific requirements or preferences for caregiver selection..."
                    className="mt-2"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="traditional" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Traditional Medicine Preferences</CardTitle>
              <CardDescription>
                Integration with traditional and alternative medicine systems
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Traditional Medicine Systems */}
                <div className="grid gap-4 md:grid-cols-2">
                  {traditionalMedicines.map((medicine) => (
                    <Card key={medicine.name}>
                      <CardHeader>
                        <div className="flex justify-between items-start">
                          <div>
                            <CardTitle className="text-base">{medicine.name}</CardTitle>
                            <CardDescription>{medicine.description}</CardDescription>
                          </div>
                          <Leaf className="h-5 w-5 text-green-500" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Network Practitioners:</span>
                            <span className="font-medium">{medicine.practitioners}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Checkbox />
                            <label className="text-sm">Include in care plan</label>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline" 
                            className="w-full"
                            onClick={scheduleTraditionalHealer}
                          >
                            Schedule Consultation
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Traditional Practices */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Traditional Practices Accommodation</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {["Yoga and Meditation", "Pranayama (Breathing exercises)", 
                        "Herbal remedies", "Massage therapy", "Acupressure",
                        "Home remedies", "Spiritual healing", "Mantras/Chanting"].map((practice) => (
                        <div key={practice} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-2">
                            <Checkbox />
                            <span className="text-sm">{practice}</span>
                          </div>
                          <Badge variant="outline">Allowed</Badge>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="festivals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Festival Calendar & Planning</CardTitle>
              <CardDescription>
                Manage care during religious and cultural festivals
              </CardDescription>
              <Button className="mt-4" onClick={updateFestivalRoster}>
                <Calendar className="h-4 w-4 mr-2" />
                Update Festival Roster
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Festival</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Community</TableHead>
                    <TableHead>Impact</TableHead>
                    <TableHead>Staff Available</TableHead>
                    <TableHead>Special Arrangements</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {upcomingFestivals.map((festival) => (
                    <TableRow key={festival.name}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {festival.name === "Diwali" && <Sparkles className="h-4 w-4 text-yellow-500" />}
                          {festival.name === "Christmas" && <Star className="h-4 w-4 text-red-500" />}
                          {festival.name === "Eid ul-Fitr" && <Moon className="h-4 w-4 text-green-500" />}
                          {festival.name === "Pongal" && <Sun className="h-4 w-4 text-orange-500" />}
                          {festival.name}
                        </div>
                      </TableCell>
                      <TableCell>{format(new Date(festival.date), "dd MMM yyyy")}</TableCell>
                      <TableCell>{festival.type}</TableCell>
                      <TableCell>{festival.community}</TableCell>
                      <TableCell>
                        <Badge variant={getImpactColor(festival.impact)}>
                          {festival.impact}
                        </Badge>
                      </TableCell>
                      <TableCell>{festival.staffAvailability}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">Configure</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Festival Preferences by Client */}
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="text-base">Client Festival Observances</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {clientPreferences.map((client) => (
                      <div key={client.id} className="flex items-center justify-between p-3 border rounded">
                        <div>
                          <p className="font-medium">{client.clientName}</p>
                          <div className="flex gap-2 mt-1">
                            {client.festivals.map((festival) => (
                              <Badge key={festival} variant="secondary" className="text-xs">
                                {festival}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button size="sm" variant="ghost">
                          <Bell className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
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