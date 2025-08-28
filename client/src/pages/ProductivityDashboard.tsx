import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import UserFriendlyWrapper from "@/components/management/UserFriendlyWrapper";
import ProductivityOptimizer from "@/components/productivity/ProductivityOptimizer";
import FunctionalityChecker from "@/components/analytics/FunctionalityChecker";
import BusinessConfigurator from "@/components/business/BusinessConfigurator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Brain, 
  Activity, 
  Settings, 
  TrendingUp,
  RefreshCw,
  Zap
} from "lucide-react";

export default function ProductivityDashboard() {
  const { user } = useAuth();
  const [isOptimizing, setIsOptimizing] = useState(false);

  const handleOptimization = async () => {
    setIsOptimizing(true);
    // Simulate optimization process
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsOptimizing(false);
  };

  const breadcrumbs = [
    { label: 'Productivity Center', route: '/productivity-dashboard' }
  ];

  const actions = [
    <Button 
      key="optimize" 
      onClick={handleOptimization}
      disabled={isOptimizing}
      data-testid="optimize-system"
    >
      <Zap className={`w-4 h-4 mr-2 ${isOptimizing ? 'animate-pulse' : ''}`} />
      {isOptimizing ? 'Optimizing...' : 'Optimize'}
    </Button>,
    <Button 
      key="settings" 
      variant="outline"
      data-testid="productivity-settings"
    >
      <Settings className="w-4 h-4 mr-2" />
      Settings
    </Button>
  ];

  return (
    <UserFriendlyWrapper
      title="Productivity & Efficiency Center"
      description="Comprehensive system optimization and functionality monitoring for maximum business efficiency"
      breadcrumbs={breadcrumbs}
      actions={actions}
    >
      <div className="space-y-6">
        {/* Quick Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-green-600">98.5%</p>
                  <p className="text-sm text-gray-600">System Health</p>
                </div>
                <Activity className="w-8 h-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-blue-600">+25%</p>
                  <p className="text-sm text-gray-600">Efficiency Gain</p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-2xl font-bold text-purple-600">94%</p>
                  <p className="text-sm text-gray-600">User Adoption</p>
                </div>
                <Brain className="w-8 h-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="optimizer" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="optimizer" data-testid="tab-optimizer">
              <Brain className="w-4 h-4 mr-2" />
              Role Optimizer
            </TabsTrigger>
            <TabsTrigger value="business" data-testid="tab-business">
              <Settings className="w-4 h-4 mr-2" />
              Business Config
            </TabsTrigger>
            <TabsTrigger value="checker" data-testid="tab-checker">
              <Activity className="w-4 h-4 mr-2" />
              System Health
            </TabsTrigger>
          </TabsList>

          <TabsContent value="optimizer">
            <ProductivityOptimizer />
          </TabsContent>

          <TabsContent value="business">
            <BusinessConfigurator />
          </TabsContent>

          <TabsContent value="checker">
            <FunctionalityChecker />
          </TabsContent>
        </Tabs>
      </div>

      <CopyrightFooter />
    </UserFriendlyWrapper>
  );
}