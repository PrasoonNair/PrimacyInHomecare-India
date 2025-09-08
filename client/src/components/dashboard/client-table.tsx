import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Phone, Filter, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { Client, Roster, Staff } from "@/types";

interface ClientTableRow extends Client {
  nextVisit?: string;
  assignedStaff?: string;
  priority: "High" | "Medium" | "Low";
}

export default function ClientTable() {
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  const { data: clients = [], isLoading } = useQuery({
    queryKey: ["/api/clients", searchQuery],
    enabled: true
  });

  const { data: todaysRosters = [] } = useQuery({
    queryKey: ["/api/rosters/today"],
    enabled: true
  });

  const handleViewClient = (clientId: string) => {
    toast({
      title: "Opening client details",
      description: "Client detail view will be implemented in the next phase"
    });
  };

  const handleEditClient = (clientId: string) => {
    toast({
      title: "Opening edit form",
      description: "Client edit form will be implemented in the next phase"
    });
  };

  const handleCallClient = (clientId: string, phone: string) => {
    if (phone) {
      window.open(`tel:${phone}`, '_self');
    } else {
      toast({
        title: "No phone number",
        description: "This client has no phone number on file",
        variant: "destructive"
      });
    }
  };

  const getClientInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "active":
        return "bg-accent/20 text-accent";
      case "pending":
        return "bg-yellow-100 text-yellow-700";
      case "inactive":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority.toLowerCase()) {
      case "high":
        return "bg-destructive/20 text-destructive";
      case "medium":
        return "bg-yellow-100 text-yellow-700";
      case "low":
        return "bg-accent/20 text-accent";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  // Enhance clients with roster data
  const enhancedClients: ClientTableRow[] = Array.isArray(clients) ? clients.map((client: any) => {
    const roster = Array.isArray(todaysRosters) ? todaysRosters.find((r: any) => r.clientId === client.id) : null;
    const priority = Math.random() > 0.7 ? "High" : Math.random() > 0.5 ? "Medium" : "Low";
    
    return {
      ...client,
      nextVisit: roster ? new Date(roster.startTime).toLocaleString() : "No visits scheduled",
      assignedStaff: roster?.staff?.user?.name || "Not assigned",
      priority
    };
  }) : [];

  if (isLoading) {
    return (
      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Recent Client Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/4"></div>
                  <div className="h-3 bg-muted rounded w-1/6"></div>
                </div>
                <div className="h-6 bg-muted rounded w-20"></div>
                <div className="h-6 bg-muted rounded w-32"></div>
                <div className="h-6 bg-muted rounded w-24"></div>
                <div className="flex space-x-2">
                  <div className="w-8 h-8 bg-muted rounded"></div>
                  <div className="w-8 h-8 bg-muted rounded"></div>
                  <div className="w-8 h-8 bg-muted rounded"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-8">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle data-testid="text-client-table-title">Recent Client Activities</CardTitle>
        <div className="flex space-x-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search clients..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
              data-testid="input-client-search"
            />
          </div>
          <Button variant="outline" data-testid="button-filter">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {enhancedClients.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">No clients found</p>
            <p className="text-sm text-muted-foreground mt-1">
              {searchQuery ? "Try adjusting your search terms" : "Start by adding your first client"}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="table-clients">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Client</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Status</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Next Visit</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Assigned Staff</th>
                  <th className="text-left py-3 px-4 font-medium text-muted-foreground">Priority</th>
                  <th className="text-right py-3 px-4 font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {enhancedClients.map((client, index) => (
                  <tr 
                    key={client.id} 
                    className="border-b border-border hover:bg-muted/50 transition-colors"
                    data-testid={`client-row-${index}`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-primary/20 text-primary rounded-full flex items-center justify-center text-sm font-medium">
                          {getClientInitials(client.fullName)}
                        </div>
                        <div>
                          <p className="font-medium text-foreground" data-testid={`text-client-name-${index}`}>
                            {client.fullName}
                          </p>
                          <p className="text-xs text-muted-foreground" data-testid={`text-client-code-${index}`}>
                            ID: {client.clientCode}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge 
                        className={getStatusColor(client.status || "active")}
                        data-testid={`badge-status-${index}`}
                      >
                        {client.status === "active" ? "Active Plan" : client.status || "Unknown"}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-sm text-foreground" data-testid={`text-next-visit-${index}`}>
                      {client.nextVisit}
                    </td>
                    <td className="py-3 px-4 text-sm text-foreground" data-testid={`text-assigned-staff-${index}`}>
                      {client.assignedStaff}
                    </td>
                    <td className="py-3 px-4">
                      <Badge 
                        className={getPriorityColor(client.priority)}
                        data-testid={`badge-priority-${index}`}
                      >
                        {client.priority}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleViewClient(client.id)}
                          className="text-muted-foreground hover:text-primary"
                          data-testid={`button-view-${index}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditClient(client.id)}
                          className="text-muted-foreground hover:text-secondary"
                          data-testid={`button-edit-${index}`}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleCallClient(client.id, client.phone)}
                          className="text-muted-foreground hover:text-accent"
                          data-testid={`button-call-${index}`}
                        >
                          <Phone className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
