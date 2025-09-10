import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  User, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  FileText,
  MessageSquare,
  Activity,
  Pill,
  Heart
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface HandoverItem {
  id: string;
  clientName: string;
  priority: "low" | "medium" | "high" | "critical";
  category: "medication" | "care" | "behavior" | "medical" | "other";
  notes: string;
  timestamp: Date;
  completed: boolean;
}

interface ShiftSummary {
  startTime: Date;
  endTime: Date;
  staffName: string;
  totalClients: number;
  completedTasks: number;
  pendingTasks: number;
  incidents: number;
  handoverItems: HandoverItem[];
}

export function ShiftHandoverModule() {
  const { toast } = useToast();
  const [currentShift, setCurrentShift] = useState<ShiftSummary>({
    startTime: new Date(Date.now() - 8 * 60 * 60 * 1000),
    endTime: new Date(),
    staffName: "Current Staff",
    totalClients: 12,
    completedTasks: 45,
    pendingTasks: 3,
    incidents: 1,
    handoverItems: [
      {
        id: "1",
        clientName: "Mrs. Sharma",
        priority: "high",
        category: "medication",
        notes: "Blood pressure medication changed today. Monitor for side effects.",
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
        completed: false
      },
      {
        id: "2",
        clientName: "Mr. Patel",
        priority: "medium",
        category: "behavior",
        notes: "Was agitated this morning. Calmed down after lunch. Keep monitoring mood.",
        timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000),
        completed: false
      },
      {
        id: "3",
        clientName: "Mrs. Khan",
        priority: "critical",
        category: "medical",
        notes: "Fall risk - nearly fell in bathroom. Physical therapy recommended increased supervision.",
        timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000),
        completed: false
      }
    ]
  });

  const [newHandoverItem, setNewHandoverItem] = useState({
    clientName: "",
    priority: "medium" as "low" | "medium" | "high" | "critical",
    category: "care" as "medication" | "care" | "behavior" | "medical" | "other",
    notes: ""
  });

  const [handoverNotes, setHandoverNotes] = useState("");

  const priorityColors = {
    low: "bg-green-100 text-green-800",
    medium: "bg-yellow-100 text-yellow-800",
    high: "bg-orange-100 text-orange-800",
    critical: "bg-red-100 text-red-800"
  };

  const categoryIcons = {
    medication: <Pill className="h-4 w-4" />,
    care: <Heart className="h-4 w-4" />,
    behavior: <User className="h-4 w-4" />,
    medical: <Activity className="h-4 w-4" />,
    other: <FileText className="h-4 w-4" />
  };

  const addHandoverItem = () => {
    if (!newHandoverItem.clientName || !newHandoverItem.notes) {
      toast({
        title: "Missing Information",
        description: "Please provide client name and notes",
        variant: "destructive"
      });
      return;
    }

    const item: HandoverItem = {
      id: Date.now().toString(),
      ...newHandoverItem,
      timestamp: new Date(),
      completed: false
    };

    setCurrentShift(prev => ({
      ...prev,
      handoverItems: [...prev.handoverItems, item]
    }));

    setNewHandoverItem({
      clientName: "",
      priority: "medium",
      category: "care",
      notes: ""
    });

    toast({
      title: "Handover Item Added",
      description: `Added for ${item.clientName}`
    });
  };

  const completeHandover = () => {
    if (!handoverNotes) {
      toast({
        title: "Missing Handover Notes",
        description: "Please provide general handover notes",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Handover Complete",
      description: "Shift handover has been successfully submitted",
    });

    // Reset form
    setHandoverNotes("");
    setCurrentShift(prev => ({
      ...prev,
      handoverItems: []
    }));
  };

  return (
    <div className="space-y-6">
      {/* Shift Summary */}
      <Card data-testid="card-shift-summary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Current Shift Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Shift Duration</p>
              <p className="text-lg font-semibold">
                {format(currentShift.startTime, "h:mm a")} - {format(currentShift.endTime, "h:mm a")}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Clients Served</p>
              <p className="text-lg font-semibold">{currentShift.totalClients}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Tasks Completed</p>
              <p className="text-lg font-semibold text-green-600">
                {currentShift.completedTasks}/{currentShift.completedTasks + currentShift.pendingTasks}
              </p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Incidents</p>
              <p className="text-lg font-semibold text-orange-600">{currentShift.incidents}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Handover Items */}
      <Card data-testid="card-handover-items">
        <CardHeader>
          <CardTitle>Critical Handover Items</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pending">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="pending">Pending Items</TabsTrigger>
              <TabsTrigger value="add">Add New Item</TabsTrigger>
            </TabsList>
            
            <TabsContent value="pending" className="space-y-3">
              {currentShift.handoverItems.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">No handover items</p>
              ) : (
                currentShift.handoverItems.map((item) => (
                  <Alert key={item.id} className="relative">
                    <div className="flex items-start gap-3">
                      <div className="mt-1">{categoryIcons[item.category]}</div>
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-semibold">{item.clientName}</h4>
                          <Badge className={priorityColors[item.priority]}>
                            {item.priority}
                          </Badge>
                        </div>
                        <AlertDescription>{item.notes}</AlertDescription>
                        <p className="text-xs text-muted-foreground">
                          {format(item.timestamp, "h:mm a")}
                        </p>
                      </div>
                    </div>
                  </Alert>
                ))
              )}
            </TabsContent>
            
            <TabsContent value="add" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="client">Client Name</Label>
                  <Input
                    id="client"
                    placeholder="Enter client name"
                    value={newHandoverItem.clientName}
                    onChange={(e) => setNewHandoverItem(prev => ({
                      ...prev,
                      clientName: e.target.value
                    }))}
                    data-testid="input-client-name"
                  />
                </div>
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <select
                    id="priority"
                    className="w-full h-10 px-3 rounded-md border"
                    value={newHandoverItem.priority}
                    onChange={(e) => setNewHandoverItem(prev => ({
                      ...prev,
                      priority: e.target.value as "low" | "medium" | "high" | "critical"
                    }))}
                    data-testid="select-priority"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </div>
              
              <div>
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="w-full h-10 px-3 rounded-md border"
                  value={newHandoverItem.category}
                  onChange={(e) => setNewHandoverItem(prev => ({
                    ...prev,
                    category: e.target.value as "medication" | "care" | "behavior" | "medical" | "other"
                  }))}
                  data-testid="select-category"
                >
                  <option value="medication">Medication</option>
                  <option value="care">Care</option>
                  <option value="behavior">Behavior</option>
                  <option value="medical">Medical</option>
                  <option value="other">Other</option>
                </select>
              </div>
              
              <div>
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Describe the handover item..."
                  value={newHandoverItem.notes}
                  onChange={(e) => setNewHandoverItem(prev => ({
                    ...prev,
                    notes: e.target.value
                  }))}
                  rows={3}
                  data-testid="textarea-notes"
                />
              </div>
              
              <Button 
                onClick={addHandoverItem} 
                className="w-full"
                data-testid="button-add-item"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Add Handover Item
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* General Handover Notes */}
      <Card data-testid="card-general-notes">
        <CardHeader>
          <CardTitle>General Handover Notes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Enter any general notes for the incoming shift..."
            value={handoverNotes}
            onChange={(e) => setHandoverNotes(e.target.value)}
            rows={4}
            data-testid="textarea-general-notes"
          />
          
          <Button 
            onClick={completeHandover}
            className="w-full"
            size="lg"
            data-testid="button-complete-handover"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            Complete Shift Handover
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}