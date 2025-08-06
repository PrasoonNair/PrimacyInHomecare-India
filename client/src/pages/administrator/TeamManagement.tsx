import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Users, UserPlus, Calendar, Settings, Phone, Mail } from "lucide-react";

export default function TeamManagement() {
  const [, setLocation] = useLocation();

  const teamMembers: any[] = [];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/?role=administrator&quick=true")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Team Management</h1>
              <p className="text-gray-600">Manage your district care team</p>
            </div>
          </div>
          <Button data-testid="button-add-member">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Team Member
          </Button>
        </div>

        <div className="text-center py-12">
          <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">No Team Members Yet</h3>
          <p className="text-gray-500 mb-4">Start building your care team by adding members.</p>
          <Button data-testid="button-add-first-member">
            <UserPlus className="h-4 w-4 mr-2" />
            Add First Team Member
          </Button>
        </div>
      </div>
    </div>
  );
}