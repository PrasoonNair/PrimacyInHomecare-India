import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function E2ETest() {
  const [testResults, setTestResults] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);

  const addResult = (message: string) => {
    setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
  };

  const runFullE2ETest = async () => {
    setIsRunning(true);
    setTestResults([]);
    
    try {
      addResult("🚀 Starting end-to-end authentication test...");
      
      // Step 1: Test login
      addResult("Step 1: Testing login API...");
      const loginResponse = await fetch("/api/auth/password-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: "gm_admin",
          password: "MCT_GM_2025!"
        }),
      });
      
      if (loginResponse.ok) {
        const loginData = await loginResponse.json();
        addResult(`✅ Login successful - Session ID: ${loginData.sessionId}`);
        addResult(`✅ User data: ${loginData.user.fullName} (${loginData.user.role})`);
        
        // Log all cookies
        addResult(`🍪 Document cookies: ${document.cookie || 'None found'}`);
        
        // Step 2: Immediate auth test
        addResult("Step 2: Testing immediate authentication...");
        const authResponse = await fetch("/api/auth/user", {
          credentials: "include"
        });
        
        if (authResponse.ok) {
          const userData = await authResponse.json();
          addResult(`✅ Authentication verified: ${userData.fullName} (${userData.role})`);
          addResult("🎉 END-TO-END TEST SUCCESSFUL!");
          
          // Step 3: Test dashboard redirect
          setTimeout(() => {
            addResult("Step 3: Redirecting to dashboard...");
            window.location.href = "/";
          }, 2000);
        } else {
          addResult(`❌ Authentication failed: ${authResponse.status}`);
          addResult(`Response headers: ${JSON.stringify(Object.fromEntries(authResponse.headers.entries()))}`);
          
          // Debug cookie issues
          addResult("🔍 Debugging cookie transmission...");
          addResult(`Browser cookies: ${document.cookie}`);
        }
      } else {
        addResult(`❌ Login failed: ${loginResponse.status}`);
      }
    } catch (error) {
      addResult(`❌ Test error: ${error}`);
    } finally {
      setIsRunning(false);
    }
  };

  const testSessionCookies = async () => {
    addResult("🔍 Testing session cookie debugging...");
    
    // Check if we can read session cookies
    const cookies = document.cookie.split(';').map(c => c.trim());
    addResult(`Found ${cookies.length} cookies: ${cookies.join(', ')}`);
    
    // Test a simple auth check
    const response = await fetch("/api/auth/user", {
      credentials: "include"
    });
    
    addResult(`Auth check status: ${response.status}`);
    if (response.ok) {
      const user = await response.json();
      addResult(`Current user: ${user.fullName} (${user.role})`);
    }
  };

  return (
    <div className="min-h-screen p-8 bg-gray-50">
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle>End-to-End Authentication Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Button 
              onClick={runFullE2ETest}
              disabled={isRunning}
              className="flex-1"
              data-testid="button-e2e-test"
            >
              {isRunning ? "Running Test..." : "Run Full E2E Test"}
            </Button>
            
            <Button 
              onClick={testSessionCookies}
              variant="outline"
              data-testid="button-cookie-test"
            >
              Test Cookies
            </Button>
          </div>
          
          <div className="bg-black text-green-400 p-4 rounded font-mono text-sm h-96 overflow-y-auto">
            {testResults.length === 0 ? (
              <div className="text-gray-500">Click "Run Full E2E Test" to start testing...</div>
            ) : (
              testResults.map((result, index) => (
                <div key={index} className="mb-1">
                  {result}
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}