import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useLocation, useParams } from "wouter";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import AssessmentForm from "@/components/forms/assessment-form";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CreateAssessment() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const params = useParams();
  const referralId = params.referralId;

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

  // Check if user has permission to create assessments
  const canCreateAssessment = user?.role === "implementor" || user?.role === "care_team_member" || user?.role === "administrator" || user?.role === "general_manager";

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!canCreateAssessment) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h2>
            <p className="text-gray-600 mb-6">
              You don't have permission to create assessments. This function is available to Care Team Members, Implementors, Administrators, and General Managers.
            </p>
            <Button 
              onClick={() => setLocation("/")}
              className="bg-primary-500 hover:bg-primary-600 text-white"
            >
              Return to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const handleSuccess = () => {
    toast({
      title: "Success",
      description: "Assessment completed successfully. Redirecting to referrals page...",
    });
    setTimeout(() => {
      setLocation("/referrals");
    }, 1500);
  };

  const handleCancel = () => {
    if (referralId) {
      setLocation("/referrals");
    } else {
      setLocation("/referrals");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setLocation("/referrals")}
              className="flex items-center"
              data-testid="button-back"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Referrals
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Clinical Assessment</h1>
              <p className="text-gray-600 mt-1">
                {referralId ? `Complete assessment for referral ${referralId}` : 'Create a new clinical assessment'}
              </p>
            </div>
          </div>
        </div>

        {/* Assessment Form */}
        <AssessmentForm
          referralId={referralId}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      </main>

      <MobileNav />
    </div>
  );
}