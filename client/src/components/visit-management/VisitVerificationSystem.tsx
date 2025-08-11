import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { ShieldCheckIcon, MapPinIcon, QrCodeIcon, SmartphoneIcon, UserCheckIcon, AlertTriangleIcon, CheckCircleIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Visit {
  id: string;
  clientId: string;
  caregiverId: string;
  scheduledDate: string;
  scheduledTime: string;
  status: string;
  location: string;
}

interface VisitVerification {
  id: string;
  visitId: string;
  verificationType: string;
  verificationData: any;
  isVerified: boolean;
  verificationScore: number;
  verificationTime: string;
  deviceInfo: any;
  ipAddress: string;
}

export function VisitVerificationSystem() {
  const [selectedVisit, setSelectedVisit] = useState<string>("");
  const [verificationType, setVerificationType] = useState<string>("gps");
  const [qrCode, setQrCode] = useState("");
  const [bluetoothDevice, setBluetoothDevice] = useState("");
  const [clientConfirmation, setClientConfirmation] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch active visits that need verification
  const { data: activeVisits = [] } = useQuery({
    queryKey: ["/api/visits", { status: "in_progress" }],
  });

  // Fetch verification history for selected visit
  const { data: verifications = [] } = useQuery({
    queryKey: ["/api/visits", selectedVisit, "verifications"],
    enabled: !!selectedVisit,
  });

  // Create verification mutation
  const verifyVisitMutation = useMutation({
    mutationFn: async ({ visitId, verificationType, verificationData }: {
      visitId: string;
      verificationType: string;
      verificationData: any;
    }) => {
      return await apiRequest(`/api/visits/${visitId}/verify`, "POST", {
        verificationType,
        verificationData,
      });
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Verification Successful",
        description: `Visit verified using ${verificationType} with ${data.verificationScore}% confidence.`,
      });
      setIsVerifying(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Verification Failed",
        description: error.message || "Failed to verify visit",
        variant: "destructive",
      });
      setIsVerifying(false);
    },
  });

  const resetForm = () => {
    setQrCode("");
    setBluetoothDevice("");
    setClientConfirmation("");
  };

  const handleGPSVerification = async () => {
    setIsVerifying(true);
    
    if (!navigator.geolocation) {
      toast({
        title: "GPS Not Available",
        description: "GPS verification is not supported by this browser.",
        variant: "destructive",
      });
      setIsVerifying(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const gpsData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now(),
        };

        verifyVisitMutation.mutate({
          visitId: selectedVisit,
          verificationType: "gps",
          verificationData: gpsData,
        });
      },
      (error) => {
        toast({
          title: "GPS Error",
          description: "Unable to get GPS location for verification.",
          variant: "destructive",
        });
        setIsVerifying(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000,
      }
    );
  };

  const handleQRCodeVerification = () => {
    if (!qrCode.trim()) {
      toast({
        title: "QR Code Required",
        description: "Please enter a QR code for verification.",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    verifyVisitMutation.mutate({
      visitId: selectedVisit,
      verificationType: "qr_code",
      verificationData: {
        qrCode: qrCode.trim(),
        scannedAt: Date.now(),
      },
    });
  };

  const handleBluetoothVerification = () => {
    if (!bluetoothDevice.trim()) {
      toast({
        title: "Bluetooth Device Required",
        description: "Please enter a Bluetooth device identifier.",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    verifyVisitMutation.mutate({
      visitId: selectedVisit,
      verificationType: "bluetooth",
      verificationData: {
        deviceId: bluetoothDevice.trim(),
        detectedAt: Date.now(),
      },
    });
  };

  const handleClientConfirmationVerification = () => {
    if (!clientConfirmation.trim()) {
      toast({
        title: "Client Confirmation Required",
        description: "Please get client confirmation code.",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    verifyVisitMutation.mutate({
      visitId: selectedVisit,
      verificationType: "client_confirmation",
      verificationData: {
        confirmationCode: clientConfirmation.trim(),
        confirmedAt: Date.now(),
      },
    });
  };

  const getVerificationTypeIcon = (type: string) => {
    switch (type) {
      case "gps":
        return <MapPinIcon className="h-4 w-4" />;
      case "qr_code":
        return <QrCodeIcon className="h-4 w-4" />;
      case "bluetooth":
        return <SmartphoneIcon className="h-4 w-4" />;
      case "client_confirmation":
        return <UserCheckIcon className="h-4 w-4" />;
      default:
        return <ShieldCheckIcon className="h-4 w-4" />;
    }
  };

  const getVerificationStatusColor = (isVerified: boolean, score: number) => {
    if (!isVerified) return "bg-red-100 text-red-800";
    if (score >= 90) return "bg-green-100 text-green-800";
    if (score >= 70) return "bg-yellow-100 text-yellow-800";
    return "bg-orange-100 text-orange-800";
  };

  const getVerificationStatusText = (isVerified: boolean, score: number) => {
    if (!isVerified) return "Failed";
    if (score >= 90) return "Excellent";
    if (score >= 70) return "Good";
    return "Fair";
  };

  return (
    <div className="space-y-6" data-testid="visit-verification-system">
      <div>
        <h2 className="text-2xl font-bold tracking-tight" data-testid="verification-title">
          Visit Verification System
        </h2>
        <p className="text-muted-foreground" data-testid="verification-description">
          Multi-factor visit verification using GPS, QR codes, Bluetooth, and client confirmation
        </p>
      </div>

      {/* Visit Selection */}
      <Card data-testid="visit-selection-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheckIcon className="h-5 w-5" />
            Select Visit to Verify
          </CardTitle>
          <CardDescription>Choose an active visit that requires verification</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={selectedVisit}
            onValueChange={setSelectedVisit}
            data-testid="select-visit"
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a visit" />
            </SelectTrigger>
            <SelectContent>
              {(activeVisits as Visit[]).map((visit: Visit) => (
                <SelectItem key={visit.id} value={visit.id}>
                  {format(new Date(visit.scheduledDate), "PPP")} - {visit.scheduledTime} - Client: {visit.clientId}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedVisit && (
        <Tabs value={verificationType} onValueChange={setVerificationType} data-testid="verification-tabs">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="gps" data-testid="tab-gps">
              <MapPinIcon className="h-4 w-4 mr-2" />
              GPS
            </TabsTrigger>
            <TabsTrigger value="qr_code" data-testid="tab-qr">
              <QrCodeIcon className="h-4 w-4 mr-2" />
              QR Code
            </TabsTrigger>
            <TabsTrigger value="bluetooth" data-testid="tab-bluetooth">
              <SmartphoneIcon className="h-4 w-4 mr-2" />
              Bluetooth
            </TabsTrigger>
            <TabsTrigger value="client_confirmation" data-testid="tab-client">
              <UserCheckIcon className="h-4 w-4 mr-2" />
              Client Confirmation
            </TabsTrigger>
          </TabsList>

          {/* GPS Verification */}
          <TabsContent value="gps" className="space-y-4" data-testid="content-gps">
            <Card data-testid="gps-verification-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPinIcon className="h-5 w-5" />
                  GPS Location Verification
                </CardTitle>
                <CardDescription>
                  Verify visit location using GPS coordinates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert data-testid="gps-info">
                    <MapPinIcon className="h-4 w-4" />
                    <AlertDescription>
                      GPS verification will check if you are within 50 meters of the scheduled visit location.
                    </AlertDescription>
                  </Alert>

                  <Button
                    onClick={handleGPSVerification}
                    disabled={isVerifying}
                    className="w-full"
                    data-testid="button-verify-gps"
                  >
                    <MapPinIcon className="h-4 w-4 mr-2" />
                    {isVerifying ? "Verifying Location..." : "Verify GPS Location"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* QR Code Verification */}
          <TabsContent value="qr_code" className="space-y-4" data-testid="content-qr">
            <Card data-testid="qr-verification-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <QrCodeIcon className="h-5 w-5" />
                  QR Code Verification
                </CardTitle>
                <CardDescription>
                  Scan or enter the QR code at the visit location
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="qr-code">QR Code</Label>
                    <Input
                      id="qr-code"
                      value={qrCode}
                      onChange={(e) => setQrCode(e.target.value)}
                      placeholder="Enter or scan QR code"
                      data-testid="input-qr-code"
                    />
                  </div>

                  <Button
                    onClick={handleQRCodeVerification}
                    disabled={isVerifying || !qrCode.trim()}
                    className="w-full"
                    data-testid="button-verify-qr"
                  >
                    <QrCodeIcon className="h-4 w-4 mr-2" />
                    {isVerifying ? "Verifying QR Code..." : "Verify QR Code"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Bluetooth Verification */}
          <TabsContent value="bluetooth" className="space-y-4" data-testid="content-bluetooth">
            <Card data-testid="bluetooth-verification-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <SmartphoneIcon className="h-5 w-5" />
                  Bluetooth Device Verification
                </CardTitle>
                <CardDescription>
                  Detect nearby Bluetooth beacon or device
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="bluetooth-device">Bluetooth Device ID</Label>
                    <Input
                      id="bluetooth-device"
                      value={bluetoothDevice}
                      onChange={(e) => setBluetoothDevice(e.target.value)}
                      placeholder="Enter Bluetooth device identifier"
                      data-testid="input-bluetooth-device"
                    />
                  </div>

                  <Alert data-testid="bluetooth-info">
                    <SmartphoneIcon className="h-4 w-4" />
                    <AlertDescription>
                      Bluetooth verification requires a registered beacon or device at the visit location.
                    </AlertDescription>
                  </Alert>

                  <Button
                    onClick={handleBluetoothVerification}
                    disabled={isVerifying || !bluetoothDevice.trim()}
                    className="w-full"
                    data-testid="button-verify-bluetooth"
                  >
                    <SmartphoneIcon className="h-4 w-4 mr-2" />
                    {isVerifying ? "Verifying Device..." : "Verify Bluetooth Device"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Client Confirmation */}
          <TabsContent value="client_confirmation" className="space-y-4" data-testid="content-client">
            <Card data-testid="client-confirmation-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserCheckIcon className="h-5 w-5" />
                  Client Confirmation
                </CardTitle>
                <CardDescription>
                  Get confirmation code from client or family member
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="client-confirmation">Confirmation Code</Label>
                    <Input
                      id="client-confirmation"
                      value={clientConfirmation}
                      onChange={(e) => setClientConfirmation(e.target.value)}
                      placeholder="Enter client confirmation code"
                      data-testid="input-client-confirmation"
                    />
                  </div>

                  <Alert data-testid="client-info">
                    <UserCheckIcon className="h-4 w-4" />
                    <AlertDescription>
                      Ask the client or family member to provide their unique confirmation code for this visit.
                    </AlertDescription>
                  </Alert>

                  <Button
                    onClick={handleClientConfirmationVerification}
                    disabled={isVerifying || !clientConfirmation.trim()}
                    className="w-full"
                    data-testid="button-verify-client"
                  >
                    <UserCheckIcon className="h-4 w-4 mr-2" />
                    {isVerifying ? "Verifying Code..." : "Verify Client Confirmation"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}

      {/* Verification History */}
      {selectedVisit && (verifications as VisitVerification[]).length > 0 && (
        <Card data-testid="verification-history-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircleIcon className="h-5 w-5" />
              Verification History
            </CardTitle>
            <CardDescription>
              {(verifications as VisitVerification[]).length} verification(s) for this visit
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4" data-testid="verification-history">
              {(verifications as VisitVerification[]).map((verification: VisitVerification) => (
                <Card key={verification.id} className="border-l-4 border-l-blue-500" data-testid={`verification-${verification.id}`}>
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="flex items-center gap-1" data-testid={`type-${verification.id}`}>
                            {getVerificationTypeIcon(verification.verificationType)}
                            {verification.verificationType.replace('_', ' ')}
                          </Badge>
                          <Badge 
                            className={getVerificationStatusColor(verification.isVerified, verification.verificationScore)}
                            data-testid={`status-${verification.id}`}
                          >
                            {getVerificationStatusText(verification.isVerified, verification.verificationScore)}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div data-testid={`time-${verification.id}`}>
                            <strong>Verification Time:</strong><br />
                            {format(new Date(verification.verificationTime), "PPp")}
                          </div>
                          <div data-testid={`score-${verification.id}`}>
                            <strong>Confidence Score:</strong><br />
                            {verification.verificationScore}%
                          </div>
                        </div>

                        {verification.verificationScore < 100 && (
                          <div className="mt-2" data-testid={`score-progress-${verification.id}`}>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Confidence Level</span>
                              <span>{verification.verificationScore}%</span>
                            </div>
                            <Progress value={verification.verificationScore} className="h-2" />
                          </div>
                        )}

                        {verification.ipAddress && (
                          <div className="text-xs text-muted-foreground" data-testid={`ip-${verification.id}`}>
                            IP Address: {verification.ipAddress}
                          </div>
                        )}

                        {verification.verificationData && (
                          <div className="mt-2 p-2 bg-muted rounded text-xs" data-testid={`data-${verification.id}`}>
                            <strong>Verification Data:</strong>
                            <pre className="mt-1 overflow-auto">
                              {JSON.stringify(verification.verificationData, null, 2)}
                            </pre>
                          </div>
                        )}
                      </div>

                      <div className="ml-4">
                        {verification.isVerified ? (
                          <CheckCircleIcon className="h-5 w-5 text-green-500" data-testid={`verified-icon-${verification.id}`} />
                        ) : (
                          <AlertTriangleIcon className="h-5 w-5 text-red-500" data-testid={`failed-icon-${verification.id}`} />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Verification Summary */}
      {selectedVisit && (
        <Card data-testid="verification-summary-card">
          <CardHeader>
            <CardTitle>Verification Summary</CardTitle>
            <CardDescription>Overall verification status for this visit</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-3 bg-blue-50 rounded-lg" data-testid="total-attempts">
                  <div className="text-2xl font-bold text-blue-600">
                    {(verifications as VisitVerification[]).length}
                  </div>
                  <div className="text-sm text-blue-800">Total Attempts</div>
                </div>
                <div className="p-3 bg-green-50 rounded-lg" data-testid="successful-verifications">
                  <div className="text-2xl font-bold text-green-600">
                    {(verifications as VisitVerification[]).filter(v => v.isVerified).length}
                  </div>
                  <div className="text-sm text-green-800">Successful</div>
                </div>
                <div className="p-3 bg-red-50 rounded-lg" data-testid="failed-verifications">
                  <div className="text-2xl font-bold text-red-600">
                    {(verifications as VisitVerification[]).filter(v => !v.isVerified).length}
                  </div>
                  <div className="text-sm text-red-800">Failed</div>
                </div>
                <div className="p-3 bg-purple-50 rounded-lg" data-testid="avg-score">
                  <div className="text-2xl font-bold text-purple-600">
                    {(verifications as VisitVerification[]).length > 0 
                      ? Math.round((verifications as VisitVerification[]).reduce((sum, v) => sum + v.verificationScore, 0) / (verifications as VisitVerification[]).length)
                      : 0}%
                  </div>
                  <div className="text-sm text-purple-800">Avg Score</div>
                </div>
              </div>

              {(verifications as VisitVerification[]).filter(v => v.isVerified).length === 0 && (verifications as VisitVerification[]).length > 0 && (
                <Alert variant="destructive" data-testid="no-successful-verification">
                  <AlertTriangleIcon className="h-4 w-4" />
                  <AlertDescription>
                    No successful verifications yet. Please try a different verification method.
                  </AlertDescription>
                </Alert>
              )}

              {(verifications as VisitVerification[]).filter(v => v.isVerified && v.verificationScore >= 90).length > 0 && (
                <Alert data-testid="high-confidence-verification">
                  <CheckCircleIcon className="h-4 w-4" />
                  <AlertDescription>
                    Visit has been successfully verified with high confidence. You can proceed with the visit.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}