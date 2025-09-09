import { useState } from "react";
import { Link } from "wouter";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import MetricsCards from "@/components/dashboard/metrics-cards";
import ActivityFeed from "@/components/dashboard/activity-feed";
import AlertsPanel from "@/components/dashboard/alerts-panel";
import PendingApprovals from "@/components/dashboard/pending-approvals";
import QuickActions from "@/components/dashboard/quick-actions";
import ClientTable from "@/components/dashboard/client-table";
import NewClientModal from "@/components/modals/new-client-modal";
import { ProductivityDashboard } from "@/components/india-features/ProductivityDashboard";
import { ComplianceDashboard } from "@/components/compliance/ComplianceDashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);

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
          <div className="h-full overflow-y-auto p-6">
            {/* Page Header */}
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
                    District Operations Dashboard
                  </h2>
                  <p className="text-muted-foreground mt-1" data-testid="text-page-subtitle">
                    Mumbai North District - Real-time Overview
                  </p>
                  <div className="mt-2 flex items-center space-x-4">
                    <Link href="/exceptions" className="text-primary hover:underline text-sm">
                      View Exception Dashboard →
                    </Link>
                    <Badge className="bg-green-500">India-Optimized</Badge>
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 flex space-x-3">
                  <button
                    onClick={() => setIsClientModalOpen(true)}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
                    data-testid="button-new-client"
                  >
                    <i className="fas fa-plus mr-2"></i>New Client
                  </button>
                  <button className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-cyan-600 transition-colors">
                    <i className="fas fa-calendar-plus mr-2"></i>Schedule Visit
                  </button>
                </div>
              </div>
            </div>

            {/* Key Metrics Cards */}
            <MetricsCards />

            {/* Main Dashboard Tabs */}
            <Tabs defaultValue="operations" className="mt-8">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="operations" data-testid="tab-operations">Operations</TabsTrigger>
                <TabsTrigger value="productivity" data-testid="tab-productivity">Productivity Suite</TabsTrigger>
                <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance & ISO</TabsTrigger>
              </TabsList>
              
              <TabsContent value="operations" className="mt-6">
                {/* Main Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column - Recent Activity */}
                  <div className="lg:col-span-2 space-y-6">
                    <ActivityFeed />
                  </div>

                  {/* Right Column - Alerts & Actions */}
                  <div className="space-y-6">
                    <AlertsPanel />
                    <PendingApprovals />
                    <QuickActions onOpenClientModal={() => setIsClientModalOpen(true)} />
                  </div>
                </div>

                {/* Client Management Table */}
                <ClientTable />
              </TabsContent>
              
              <TabsContent value="productivity" className="mt-6">
                <ProductivityDashboard />
              </TabsContent>
              
              <TabsContent value="compliance" className="mt-6">
                <ComplianceDashboard />
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>

      <NewClientModal 
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
      />
    </div>
  );
}
