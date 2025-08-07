import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Search, 
  Filter, 
  UserX, 
  UserCheck, 
  Edit, 
  Eye,
  Download,
  Plus,
  AlertTriangle,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Shield,
  Activity
} from "lucide-react";

interface StaffMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  district: string;
  status: 'active' | 'unavailable' | 'resigned' | 'discharged';
  joinDate: string;
  lastActive: string;
  clientsAssigned: number;
  performance: number;
  specializations: string[];
}

export default function StaffListView({ userRole }: { userRole: string }) {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterDistrict, setFilterDistrict] = useState("all");
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [actionDialog, setActionDialog] = useState<{ open: boolean; type: string; staff: StaffMember | null }>({
    open: false,
    type: '',
    staff: null
  });
  const [actionReason, setActionReason] = useState("");

  // Mock data - replace with actual API call
  const mockStaffData: StaffMember[] = [
    {
      id: '1',
      name: 'Sarah Johnson',
      email: 'sarah.johnson@primacy.com',
      phone: '+91 98765 43210',
      role: 'care_team_member',
      district: 'Mumbai',
      status: 'active',
      joinDate: '2024-01-15',
      lastActive: '2025-01-07',
      clientsAssigned: 8,
      performance: 92,
      specializations: ['Elderly Care', 'Physiotherapy']
    },
    {
      id: '2',
      name: 'Rohit Mehta',
      email: 'rohit.mehta@primacy.com',
      phone: '+91 98765 43211',
      role: 'implementor',
      district: 'Mumbai',
      status: 'active',
      joinDate: '2023-06-20',
      lastActive: '2025-01-07',
      clientsAssigned: 12,
      performance: 88,
      specializations: ['Assessment', 'Care Planning']
    },
    {
      id: '3',
      name: 'Priya Sharma',
      email: 'priya.sharma@primacy.com',
      phone: '+91 98765 43212',
      role: 'care_team_member',
      district: 'Delhi',
      status: 'unavailable',
      joinDate: '2024-03-10',
      lastActive: '2025-01-05',
      clientsAssigned: 5,
      performance: 85,
      specializations: ['Post-Surgery Care', 'Medication Management']
    },
    {
      id: '4',
      name: 'Amit Kumar',
      email: 'amit.kumar@primacy.com',
      phone: '+91 98765 43213',
      role: 'administrator',
      district: 'Bangalore',
      status: 'active',
      joinDate: '2023-01-05',
      lastActive: '2025-01-07',
      clientsAssigned: 0,
      performance: 94,
      specializations: ['Operations', 'Training']
    },
    {
      id: '5',
      name: 'Sunita Yadav',
      email: 'sunita.yadav@primacy.com',
      phone: '+91 98765 43214',
      role: 'care_team_member',
      district: 'Mumbai',
      status: 'resigned',
      joinDate: '2022-08-15',
      lastActive: '2024-12-31',
      clientsAssigned: 0,
      performance: 78,
      specializations: ['Dementia Care', 'Companion Care']
    }
  ];

  const { data: staffList = mockStaffData, isLoading } = useQuery({
    queryKey: ['/api/staff'],
    queryFn: async () => mockStaffData,
    enabled: ['general_manager', 'administrator', 'hr'].includes(userRole)
  });

  const updateStaffStatus = useMutation({
    mutationFn: async ({ staffId, status, reason }: { staffId: string; status: string; reason: string }) => {
      // API call would go here
      const response = await fetch('/api/staff/status', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId, status, reason })
      });
      if (!response.ok) throw new Error('Failed to update staff status');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/staff'] });
      toast({
        title: "Status Updated",
        description: "Staff member status has been updated successfully.",
      });
      setActionDialog({ open: false, type: '', staff: null });
      setActionReason("");
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Failed to update staff status. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Filter staff based on search and filters
  const filteredStaff = staffList.filter(staff => {
    const matchesSearch = staff.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          staff.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          staff.phone.includes(searchTerm);
    const matchesRole = filterRole === 'all' || staff.role === filterRole;
    const matchesStatus = filterStatus === 'all' || staff.status === filterStatus;
    const matchesDistrict = filterDistrict === 'all' || staff.district === filterDistrict;
    
    return matchesSearch && matchesRole && matchesStatus && matchesDistrict;
  });

  const handleStatusChange = (type: string, staff: StaffMember) => {
    setActionDialog({ open: true, type, staff });
  };

  const confirmStatusChange = () => {
    if (!actionDialog.staff || !actionReason.trim()) {
      toast({
        title: "Reason Required",
        description: "Please provide a reason for this action.",
        variant: "destructive"
      });
      return;
    }

    let newStatus = actionDialog.staff.status;
    switch (actionDialog.type) {
      case 'discharge':
        newStatus = 'discharged';
        break;
      case 'unavailable':
        newStatus = 'unavailable';
        break;
      case 'resign':
        newStatus = 'resigned';
        break;
      case 'activate':
        newStatus = 'active';
        break;
    }

    updateStaffStatus.mutate({
      staffId: actionDialog.staff.id,
      status: newStatus,
      reason: actionReason
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-700">Active</Badge>;
      case 'unavailable':
        return <Badge className="bg-yellow-100 text-yellow-700">Unavailable</Badge>;
      case 'resigned':
        return <Badge className="bg-gray-100 text-gray-700">Resigned</Badge>;
      case 'discharged':
        return <Badge className="bg-red-100 text-red-700">Discharged</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    const roleDisplay: Record<string, string> = {
      'care_team_member': 'Care Team',
      'implementor': 'Implementor',
      'administrator': 'Administrator',
      'general_manager': 'General Manager',
      'hr': 'HR'
    };
    return <Badge variant="outline">{roleDisplay[role] || role}</Badge>;
  };

  if (isLoading) {
    return <div className="flex items-center justify-center h-64">Loading staff data...</div>;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-2xl flex items-center">
          <Users className="w-6 h-6 mr-2" />
          Staff Management
        </CardTitle>
        <CardDescription>
          Manage staff members, their availability, and employment status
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
                data-testid="input-staff-search"
              />
            </div>
          </div>
          
          <Select value={filterRole} onValueChange={setFilterRole}>
            <SelectTrigger className="w-[180px]" data-testid="select-role-filter">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="care_team_member">Care Team</SelectItem>
              <SelectItem value="implementor">Implementor</SelectItem>
              <SelectItem value="administrator">Administrator</SelectItem>
              <SelectItem value="general_manager">General Manager</SelectItem>
            </SelectContent>
          </Select>

          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="unavailable">Unavailable</SelectItem>
              <SelectItem value="resigned">Resigned</SelectItem>
              <SelectItem value="discharged">Discharged</SelectItem>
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

          <Button data-testid="button-add-staff">
            <Plus className="w-4 h-4 mr-2" />
            Add Staff
          </Button>
        </div>

        {/* Staff Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {staffList.filter(s => s.status === 'active').length}
            </div>
            <div className="text-sm text-blue-800">Active Staff</div>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">
              {staffList.filter(s => s.status === 'unavailable').length}
            </div>
            <div className="text-sm text-yellow-800">Unavailable</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-gray-600">
              {staffList.filter(s => s.status === 'resigned').length}
            </div>
            <div className="text-sm text-gray-800">Resigned</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {staffList.filter(s => s.status === 'discharged').length}
            </div>
            <div className="text-sm text-red-800">Discharged</div>
          </div>
        </div>

        {/* Staff Table */}
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>District</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Clients</TableHead>
                <TableHead>Performance</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredStaff.map((staff) => (
                <TableRow key={staff.id} data-testid={`row-staff-${staff.id}`}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{staff.name}</div>
                      <div className="text-sm text-gray-500">{staff.email}</div>
                    </div>
                  </TableCell>
                  <TableCell>{getRoleBadge(staff.role)}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1 text-gray-400" />
                      {staff.district}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(staff.status)}</TableCell>
                  <TableCell>
                    <div className="text-center">{staff.clientsAssigned}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Activity className="w-3 h-3 mr-1 text-gray-400" />
                      {staff.performance}%
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm text-gray-500">
                      {new Date(staff.lastActive).toLocaleDateString()}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex space-x-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setSelectedStaff(staff)}
                        data-testid={`button-view-${staff.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      
                      {staff.status === 'active' && (
                        <>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleStatusChange('unavailable', staff)}
                            data-testid={`button-unavailable-${staff.id}`}
                          >
                            <UserX className="w-4 h-4 text-yellow-600" />
                          </Button>
                          {userRole === 'general_manager' && (
                            <Button 
                              variant="ghost" 
                              size="sm"
                              onClick={() => handleStatusChange('discharge', staff)}
                              data-testid={`button-discharge-${staff.id}`}
                            >
                              <AlertTriangle className="w-4 h-4 text-red-600" />
                            </Button>
                          )}
                        </>
                      )}
                      
                      {staff.status === 'unavailable' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleStatusChange('activate', staff)}
                          data-testid={`button-activate-${staff.id}`}
                        >
                          <UserCheck className="w-4 h-4 text-green-600" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        {/* Action Dialog */}
        <Dialog open={actionDialog.open} onOpenChange={(open) => setActionDialog({ ...actionDialog, open })}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {actionDialog.type === 'discharge' && 'Discharge Staff Member'}
                {actionDialog.type === 'unavailable' && 'Mark as Unavailable'}
                {actionDialog.type === 'resign' && 'Process Resignation'}
                {actionDialog.type === 'activate' && 'Reactivate Staff Member'}
              </DialogTitle>
              <DialogDescription>
                {actionDialog.staff && (
                  <div className="mt-2">
                    <p className="font-medium">{actionDialog.staff.name}</p>
                    <p className="text-sm text-gray-500">{actionDialog.staff.email}</p>
                  </div>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="reason">Reason for {actionDialog.type}</Label>
                <Textarea
                  id="reason"
                  placeholder="Please provide a detailed reason..."
                  value={actionReason}
                  onChange={(e) => setActionReason(e.target.value)}
                  rows={4}
                  data-testid="textarea-action-reason"
                />
              </div>
              {actionDialog.type === 'discharge' && (
                <div className="bg-red-50 p-3 rounded-lg">
                  <p className="text-sm text-red-800">
                    <AlertTriangle className="w-4 h-4 inline mr-1" />
                    Warning: This action will remove the staff member from all active assignments.
                  </p>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button 
                variant="outline" 
                onClick={() => {
                  setActionDialog({ open: false, type: '', staff: null });
                  setActionReason("");
                }}
              >
                Cancel
              </Button>
              <Button 
                onClick={confirmStatusChange}
                variant={actionDialog.type === 'discharge' ? 'destructive' : 'default'}
                data-testid="button-confirm-action"
              >
                Confirm {actionDialog.type === 'discharge' ? 'Discharge' : 'Update'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Staff Detail Dialog */}
        {selectedStaff && (
          <Dialog open={!!selectedStaff} onOpenChange={() => setSelectedStaff(null)}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Staff Member Details</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Name</Label>
                    <p className="font-medium">{selectedStaff.name}</p>
                  </div>
                  <div>
                    <Label>Status</Label>
                    <div className="mt-1">{getStatusBadge(selectedStaff.status)}</div>
                  </div>
                  <div>
                    <Label>Email</Label>
                    <p className="text-sm">{selectedStaff.email}</p>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <p className="text-sm">{selectedStaff.phone}</p>
                  </div>
                  <div>
                    <Label>Role</Label>
                    <div className="mt-1">{getRoleBadge(selectedStaff.role)}</div>
                  </div>
                  <div>
                    <Label>District</Label>
                    <p className="text-sm">{selectedStaff.district}</p>
                  </div>
                  <div>
                    <Label>Join Date</Label>
                    <p className="text-sm">{new Date(selectedStaff.joinDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <Label>Last Active</Label>
                    <p className="text-sm">{new Date(selectedStaff.lastActive).toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div>
                  <Label>Specializations</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {selectedStaff.specializations.map((spec, idx) => (
                      <Badge key={idx} variant="secondary">{spec}</Badge>
                    ))}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{selectedStaff.clientsAssigned}</div>
                    <div className="text-sm text-blue-800">Active Clients</div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{selectedStaff.performance}%</div>
                    <div className="text-sm text-green-800">Performance Score</div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedStaff(null)}>
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </CardContent>
    </Card>
  );
}