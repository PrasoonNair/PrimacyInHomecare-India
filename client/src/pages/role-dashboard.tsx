import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import SuperAdminDashboard from "@/pages/dashboards/super-admin-dashboard";
import FranchiseOwnerDashboard from "@/pages/dashboards/franchise-owner-dashboard";
import DistrictManagerDashboard from "@/pages/dashboards/district-manager-dashboard";
import BranchManagerDashboard from "@/pages/dashboards/branch-manager-dashboard";
import SupportCoordinatorDashboard from "@/pages/dashboards/support-coordinator-dashboard";
import AdminDashboard from "@/pages/dashboards/admin-dashboard";
import NurseDashboard from "@/pages/dashboards/nurse-dashboard";
import CarerDashboard from "@/pages/dashboards/carer-dashboard";
import FamilyMemberDashboard from "@/pages/dashboards/family-member-dashboard";
import NewClientModal from "@/components/modals/new-client-modal";

export default function RoleDashboard() {
  const { currentRole } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

  const renderDashboard = () => {
    switch (currentRole) {
      case "super-admin":
        return <SuperAdminDashboard />;
      case "franchise-owner":
        return <FranchiseOwnerDashboard />;
      case "district-manager":
        return <DistrictManagerDashboard />;
      case "branch-manager":
        return <BranchManagerDashboard />;
      case "support-coordinator":
        return <SupportCoordinatorDashboard />;
      case "admin":
        return <AdminDashboard />;
      case "nurse":
        return <NurseDashboard />;
      case "carer":
        return <CarerDashboard />;
      case "family-member":
        return <FamilyMemberDashboard />;
      default:
        return <DistrictManagerDashboard />; // Default fallback
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenClientModal={() => setIsClientModalOpen(true)}
      />
      
      <div className="flex h-screen pt-16">
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        {/* Mobile overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto">
            {/* Role-specific dashboard content */}
            {renderDashboard()}
            
            {/* Exception Dashboard Link - shown for management roles */}
            {["super-admin", "franchise-owner", "district-manager", "branch-manager"].includes(currentRole) && (
              <div className="p-6 border-t">
                <Link href="/exceptions" className="text-primary hover:underline text-sm">
                  View Exception Dashboard →
                </Link>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modals */}
      <NewClientModal 
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
      />
    </div>
  );
}