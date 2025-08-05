import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function DirectLogin() {
  const [status, setStatus] = useState<string>("");

  const handleDirectLogin = async () => {
    setStatus("Logging in...");
    
    try {
      const response = await fetch("/api/auth/password-login", {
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

      if (response.ok) {
        const data = await response.json();
        setStatus(`✅ Login successful! Session ID: ${data.sessionId}`);
        
        // Wait a moment then test auth
        setTimeout(async () => {
          const authResponse = await fetch("/api/auth/user", {
            credentials: "include"
          });
          
          if (authResponse.ok) {
            const userData = await authResponse.json();
            setStatus(`✅ Authentication verified! User: ${userData.fullName} (${userData.role})`);
            
            // Redirect to dashboard after success
            setTimeout(() => {
              window.location.href = "/";
            }, 2000);
          } else {
            setStatus(`❌ Auth check failed: ${authResponse.status} - Cookie not maintained`);
            
            // Try manual cookie debugging
            console.log('Document cookies:', document.cookie);
            console.log('Auth response headers:', Object.fromEntries(authResponse.headers.entries()));
          }
        }, 1000);
      } else {
        setStatus(`Login failed: ${response.status}`);
      }
    } catch (error) {
      setStatus(`Error: ${error}`);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Direct Login Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleDirectLogin}
            className="w-full"
            data-testid="button-direct-login"
          >
            Login as General Manager
          </Button>
          
          {status && (
            <div className="p-4 bg-gray-100 rounded text-sm">
              {status}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}