import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Search, 
  Filter,
  UserX,
  Eye,
  Edit,
  Download,
  Plus,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Heart,
  Activity,
  AlertTriangle,
  FileText,
  Clock,
  User
} from "lucide-react";

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  age: number;
  district: string;
  status: 'active' | 'inactive' | 'discharged' | 'on_hold';
  careLevel: 'low' | 'medium' | 'high' | 'critical';
  enrollmentDate: string;
  lastVisit: string;
  assignedCareWorkers: number;
  wellnessScore: number;
  emergencyContact: {
    name: string;
    phone: string;
    relation: string;
  };
  conditions: string[];
  nextAppointment: string;
}

export default function ClientListView({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterCareLevel, setFilterCareLevel] = useState("all");
  const [filterDistrict, setFilterDistrict] = useState("all");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [dischargeDialog, setDischargeDialog] = useState<{ open: boolean; client: Client | null }>({
    open: false,
    client: null
  });
  const [dischargeReason, setDischargeReason] = useState("");

  // Mock data - replace with actual API call
  const mockClientData: Client[] = [
    {
      id: '1',
      name: 'Ramesh Patel',
      email: 'ramesh.patel@email.com',
      phone: '+91 98765 12345',
      age: 72,
      district: 'Mumbai',
      status: 'active',
      careLevel: 'high',
      enrollmentDate: '2024-01-15',
      lastVisit: '2025-01-06',
      assignedCareWorkers: 3,
      wellnessScore: 87,
      emergencyContact: {
        name: 'Aditi Patel',
        phone: '+91 98765 12346',
        relation: 'Daughter'
      },
      conditions: ['Diabetes', 'Hypertension', 'Arthritis'],
      nextAppointment: '2025-01-08'
    },
    {
      id: '2',
      name: 'Sushma Krishnan',
      email: 'sushma.k@email.com',
      phone: '+91 98765 12347',
      age: 68,
      district: 'Bangalore',
      status: 'active',
      careLevel: 'medium',
      enrollmentDate: '2024-03-20',
      lastVisit: '2025-01-05',
      assignedCareWorkers: 2,
      wellnessScore: 92,
      emergencyContact: {
        name: 'Kiran Krishnan',
        phone: '+91 98765 12348',
        relation: 'Son'
      },
      conditions: ['Post-Surgery Recovery', 'Mobility Issues'],
      nextAppointment: '2025-01-09'
    },
    {
      id: '3',
      name: 'Vijay Kumar',
      email: 'vijay.kumar@email.com',
      phone: '+91 98765 12349',
      age: 78,
      district: 'Delhi',
      status: 'on_hold',
      careLevel: 'low',
      enrollmentDate: '2023-11-10',
      lastVisit: '2024-12-20',
      assignedCareWorkers: 1,
      wellnessScore: 75,
      emergencyContact: {
        name: 'Priya Kumar',
        phone: '+91 98765 12350',
        relation: 'Wife'
      },
      conditions: ['General Care', 'Medication Management'],
      nextAppointment: 'To be scheduled'
    },
    {
      id: '4',
      name: 'Lakshmi Menon',
      email: 'lakshmi.m@email.com',
      phone: '+91 98765 12351',
      age: 65,
      district: 'Chennai',
      status: 'active',
      careLevel: 'critical',
      enrollmentDate: '2024-05-15',
      lastVisit: '2025-01-07',
      assignedCareWorkers: 4,
      wellnessScore: 65,
      emergencyContact: {
        name: 'Suresh Menon',
        phone: '+91 98765 12352',
        relation: 'Husband'
      },
      conditions: ['Dementia', 'Heart Condition', 'Diabetes'],
      nextAppointment: '2025-01-08'
    },
    {
      id: '5',
      name: 'Arun Sharma',
      email: 'arun.sharma@email.com',
      phone: '+91 98765 12353',
      age: 70,
      district: 'Mumbai',
      status: 'discharged',
      careLevel: 'low',
      enrollmentDate: '2023-06-01',
      lastVisit: '2024-11-30',
      assignedCareWorkers: 0,
      wellnessScore: 95,
      emergencyContact: {
        name: 'Neha Sharma',
        phone: '+91 98765 12354',
        relation: 'Daughter'
      },
      conditions: ['Recovered'],
      nextAppointment: 'N/A'
    }
  ];

  const { data: clientList = mockClientData, isLoading } = useQuery({
    queryKey: ['/api/clients'],
    queryFn: async () => mockClientData,
    enabled: ['general_manager', 'administrator', 'care_team_member'].includes(userRole)
  });

  const dischargeClient = useMutation({
    mutationFn: async ({ clientId, reason }: { clientId: string; reason: string }) => {
      // API call would go here
      const response = await fetch('/api/clients/discharge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, reason })
      });
      if (!response.ok) throw new Error('Failed to discharge client');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/clients'] });
      toast({
        title: "Client Discharged",
        description: "Client has been successfully discharged from care.",
      });
      setDischargeDialog({ open: false, client: null });
      setDischargeReason("");
    },
    onError: () => {
      toast({
        title: "Discharge Failed",
        description: "Failed to discharge client. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Filter clients based on search and filters
  const filteredClients = clientList.filter(client => {
    const matchesSearch = client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          client.phone.includes(searchTerm);
    const matchesStatus = filterStatus === 'all' || client.status === filterStatus;
    const matchesCareLevel = filterCareLevel === 'all' || client.careLevel === filterCareLevel;
    const matchesDistrict = filterDistrict === 'all' || client.district === filterDistrict;
    
    return matchesSearch && matchesStatus && matchesCareLevel && matchesDistrict;
  });

  const handleDischarge = (client: Client) => {
    setDischargeDialog({ open: true, client });
  };

  const confirmDischarge = () => {
    if (!dischargeDialog.client || !dischargeReason.trim()) {
      toast({
        title: "Reason Required",
        description: "Please provide a reason for discharge.",
        variant: "destructive"
      });
      return;
    }

    dischargeClient.mutate({
      clientId: dischargeDialog.client.id,
      reason: dischargeReason
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700">Active</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-700">Inactive</Badge>;
      case 'on_hold':
        return <Badge className="bg-yellow-100 text-yellow-700">On Hold</Badge>;
      case 'discharged':
        return <Badge className="bg-red-100 text-red-700">Discharged</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getCareLevelBadge = (level: string) => {
    switch (level) {
      case 'low':
        return <Badge variant="outline" className="text-blue-600">Low</Badge>;
      case 'medium':
        return <Badge variant="outline" className="text-yellow-600">Medium</Badge>;
      case 'high':
        return <Badge variant="outline" className="text-orange-600">High</Badge>;
      case 'critical':
        return <Badge variant="outline" className="text-red-600">Critical</Badge>;
      default:
        return <Badge variant="outline">{level}</Badge>;
    }
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading client data...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
          <Users className="w-6 h-6 mr-2" />
          Client Management
        </CardTitle>
        <CardDescription>
          Manage clients, their care plans, and service status
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Filters and Search */}
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Search by name, email or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
                data-testid="input-client-search"
              />
            </div>
          </div>
          
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
              <SelectItem value="on_hold">On Hold</SelectItem>
              <SelectItem value="discharged">Discharged</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterCareLevel} onValueChange={setFilterCareLevel}>
            <SelectTrigger className="w-[180px]" data-testid="select-care-level-filter">
              <SelectValue placeholder="Filter by care level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Levels</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterDistrict} onValueChange={setFilterDistrict}>
            <SelectTrigger className="w-[180px]" data-testid="select-district-filter">
              <SelectValue placeholder="Filter by district" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              <SelectItem value="Mumbai">Mumbai</SelectItem>
              <SelectItem value="Delhi">Delhi</SelectItem>
              <SelectItem value="Bangalore">Bangalore</SelectItem>
              <SelectItem value="Chennai">Chennai</SelectItem>
              <SelectItem value="Pune">Pune</SelectItem>
            </SelectContent>
          </Select>

          <Button variant="outline" data-testid="button-export">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>

          <Button data-testid="button-add-client">
            <Plus className="w-4 h-4 mr-2" />
            Add Client
          </Button>
        </div>

        {/* Client Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-green-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {clientList.filter(c => c.status === 'active').length}
            </div>
            <div className="text-sm text-green-800">Active Clients</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {clientList.filter(c => c.careLevel === 'critical').length}
            </div>
            <div className="text-sm text-red-800">Critical Care</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {Math.round(clientList.reduce((acc, c) => acc + c.wellnessScore, 0) / clientList.length)}%
            </div>
            <div className="text-sm text-blue-800">Avg Wellness Score</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {clientList.reduce((acc, c) => acc + c.assignedCareWorkers, 0)}
            </div>
            <div className="text-sm text-purple-800">Total Assignments</div>
          </div>
        </div>

        {/* Client Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Age</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Care Level</TableHead>
                <TableHead>Wellness</TableHead>
                <TableHead>Care Team</TableHead>
                <TableHead>Next Visit</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients.map((client) => (
                <TableRow key={client.id} data-testid={`row-client-${client.id}`}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{client.name}</div>
                      <div className="text-sm text-gray-500">{client.phone}</div>
                    </div>
                  </TableCell>
                  <TableCell>{client.age}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-gray-400" />
                      {client.district}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(client.status)}</TableCell>
                  <TableCell>{getCareLevelBadge(client.careLevel)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Progress value={client.wellnessScore} className="w-16 h-2" />
                      <span className="text-sm font-medium">{client.wellnessScore}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-center">{client.assignedCareWorkers}</div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      {client.nextAppointment === 'N/A' || client.nextAppointment === 'To be scheduled' 
                        ? client.nextAppointment 
                        : new Date(client.nextAppointment).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedClient(client)}
                        data-testid={`button-view-${client.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      
                      <Button 
                        variant="ghost" 
                        size="sm"
                        data-testid={`button-edit-${client.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      
                      {client.status === 'active' && userRole === 'administrator' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDischarge(client)}
                          data-testid={`button-discharge-${client.id}`}
                        >
                          <UserX className="w-4 h-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Discharge Dialog */}
        <Dialog open={dischargeDialog.open} onOpenChange={(open) => setDischargeDialog({ ...dischargeDialog, open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Discharge Client</DialogTitle>
              <DialogDescription>
                {dischargeDialog.client && (
                  <div className="mt-2">
                    <p className="font-medium">{dischargeDialog.client.name}</p>
                    <p className="text-sm text-gray-500">Age: {dischargeDialog.client.age} | District: {dischargeDialog.client.district}</p>
                  </div>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="discharge-reason">Reason for Discharge</Label>
                <Textarea
                  id="discharge-reason"
                  placeholder="Please provide reason for discharge (e.g., recovered, relocated, etc.)..."
                  value={dischargeReason}
                  onChange={(e) => setDischargeReason(e.target.value)}
                  rows={4}
                  data-testid="textarea-discharge-reason"
                />
              </div>
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-sm text-yellow-800">
                  <AlertTriangle className="w-4 h-4 inline mr-1" />
                  Note: Discharged clients will be removed from active care and their assigned care workers will be notified.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setDischargeDialog({ open: false, client: null });
                  setDischargeReason("");
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={confirmDischarge}
                variant="destructive"
                data-testid="button-confirm-discharge"
              >
                Confirm Discharge
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Client Detail Dialog */}
        {selectedClient && (
          <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Client Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Name</Label>
                    <p className="font-medium">{selectedClient.name}</p>
                  </div>
                  <div>
                    <Label>Age</Label>
                    <p className="font-medium">{selectedClient.age} years</p>
                  </div>
                  <div>
                    <Label>Email</Label>
                    <p className="text-sm">{selectedClient.email}</p>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <p className="text-sm">{selectedClient.phone}</p>
                  </div>
                  <div>
                    <Label>District</Label>
                    <p className="text-sm">{selectedClient.district}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedClient.status)}</div>
                  </div>
                  <div>
                    <Label>Care Level</Label>
                    <div className="mt-1">{getCareLevelBadge(selectedClient.careLevel)}</div>
                  </div>
                  <div>
                    <Label>Enrollment Date</Label>
                    <p className="text-sm">{new Date(selectedClient.enrollmentDate).toLocaleDateString()}</p>
                  </div>
                </div>

                <div>
                  <Label>Medical Conditions</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedClient.conditions.map((condition, idx) => (
                      <Badge key={idx} variant="secondary">{condition}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <Label>Emergency Contact</Label>
                  <div className="bg-gray-50 p-3 rounded-lg mt-2">
                    <p className="font-medium">{selectedClient.emergencyContact.name}</p>
                    <p className="text-sm text-gray-600">
                      {selectedClient.emergencyContact.relation} • {selectedClient.emergencyContact.phone}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{selectedClient.wellnessScore}%</div>
                    <div className="text-sm text-blue-800">Wellness Score</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{selectedClient.assignedCareWorkers}</div>
                    <div className="text-sm text-green-800">Care Workers</div>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <div className="text-sm font-bold text-purple-600">
                      {selectedClient.nextAppointment === 'N/A' || selectedClient.nextAppointment === 'To be scheduled' 
                        ? selectedClient.nextAppointment 
                        : new Date(selectedClient.nextAppointment).toLocaleDateString()}
                    </div>
                    <div className="text-sm text-purple-800">Next Visit</div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedClient(null)}>
                  Close
                </Button>
                <Button>
                  <FileText className="w-4 h-4 mr-2" />
                  View Care Plan
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}