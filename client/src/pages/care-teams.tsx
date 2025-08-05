import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Plus, Search, Users, Phone, Mail } from "lucide-react";

export default function CareTeams() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch care team members
  const { data: careTeamMembers = [], isLoading: isLoadingMembers } = useQuery<any[]>({
    queryKey: ["/api/users", { role: "care_team_member" }],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-success/20 text-success";
      case "inactive": return "bg-gray-200 text-gray-700";
      case "suspended": return "bg-error/20 text-error";
      default: return "bg-gray-200 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Care Team Management</h1>
            <p className="text-gray-600 mt-1">Manage care team members and assignments</p>
          </div>
          <Button 
            className="bg-primary-500 hover:bg-primary-600 text-white mt-4 sm:mt-0"
            data-testid="button-add-member"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add Team Member
          </Button>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Search team members..." 
              className="pl-10"
              data-testid="input-search-members"
            />
          </div>
        </div>

        {/* Team Members Grid */}
        {isLoadingMembers ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading team members...</p>
          </div>
        ) : careTeamMembers.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-gray-400 mb-4">
                <Users className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No team members found</h3>
              <p className="text-gray-500">Start by adding your first care team member.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {careTeamMembers.map((member: any) => (
              <Card 
                key={member.id} 
                className="hover:shadow-material-2 transition-shadow"
                data-testid={`card-member-${member.id}`}
              >
                <CardHeader className="pb-4">
                  <div className="flex items-center space-x-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage 
                        src={member.profileImageUrl} 
                        alt={`${member.firstName} ${member.lastName}`}
                        className="object-cover"
                      />
                      <AvatarFallback>
                        {member.firstName?.[0]}{member.lastName?.[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <CardTitle className="text-lg">
                        {member.firstName} {member.lastName}
                      </CardTitle>
                      <p className="text-sm text-gray-600">{member.role.replace('_', ' ')}</p>
                    </div>
                    <Badge className={getStatusColor(member.status)}>
                      {member.status}
                    </Badge>
                  </div>
                </CardHeader>
                
                <CardContent>
                  <div className="space-y-3">
                    {member.email && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">{member.email}</span>
                      </div>
                    )}
                    
                    {member.phoneNumber && (
                      <div className="flex items-center space-x-2 text-sm">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600">{member.phoneNumber}</span>
                      </div>
                    )}
                    
                    {member.district && (
                      <div className="text-sm">
                        <span className="font-medium text-gray-900">District: </span>
                        <span className="text-gray-600">{member.district}</span>
                      </div>
                    )}
                    
                    <div className="text-sm">
                      <span className="font-medium text-gray-900">Joined: </span>
                      <span className="text-gray-600">
                        {new Date(member.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="mt-4 pt-4 border-t border-gray-200 flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      data-testid={`button-view-profile-${member.id}`}
                    >
                      View Profile
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      data-testid={`button-assignments-${member.id}`}
                    >
                      Assignments
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Team Performance Summary */}
        <div className="mt-12">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Team Performance Overview</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-primary-600 mb-2">156</div>
                <p className="text-sm text-gray-600">Total Members</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-success mb-2">98%</div>
                <p className="text-sm text-gray-600">Attendance Rate</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-warning mb-2">12</div>
                <p className="text-sm text-gray-600">Training Due</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6 text-center">
                <div className="text-2xl font-bold text-info mb-2">4.6/5</div>
                <p className="text-sm text-gray-600">Avg Rating</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <MobileNav />
    </div>
  );
}
