import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Calendar, User, CheckCircle, Clock, Phone } from "lucide-react";

export default function MyCarePlan() {
  const [, setLocation] = useLocation();

  const carePlan = {
    title: "Personal Care Plan",
    startDate: null,
    duration: null,
    progress: 0,
    careTeam: [],
    goals: [],
    services: []
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/?role=client&quick=true")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Care Plan</h1>
              <p className="text-gray-600">Your personalized healthcare journey</p>
            </div>
          </div>
          <Button data-testid="button-contact-team">
            <Phone className="h-4 w-4 mr-2" />
            Contact Care Team
          </Button>
        </div>

        {/* Plan Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Heart className="h-5 w-5 mr-2" />
              {carePlan.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No Care Plan Assigned</h3>
              <p className="text-gray-500 mb-4">Your personalized care plan will appear here once it's created by your care team.</p>
              <Button data-testid="button-contact-admin">
                Contact Administrator
              </Button>
            </div>
          </CardContent>
        </Card>


      </div>
    </div>
  );
}