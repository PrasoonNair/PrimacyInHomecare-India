import React, { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Camera, 
  Video, 
  Image, 
  Upload, 
  Download, 
  Trash2,
  Edit,
  Eye,
  Maximize2,
  Settings,
  FileText,
  Scan,
  QrCode,
  CameraOff,
  Zap,
  Filter,
  Crop,
  RotateCcw,
  FlipHorizontal,
  Plus
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CapturedMedia {
  id: string;
  type: "photo" | "video" | "document_scan" | "qr_scan";
  filename: string;
  size: number;
  mimeType: string;
  url: string;
  thumbnailUrl?: string;
  captureDate: string;
  capturedBy: string;
  metadata: {
    width?: number;
    height?: number;
    duration?: number; // for videos
    deviceInfo?: string;
    location?: {
      latitude: number;
      longitude: number;
    };
    quality?: "low" | "medium" | "high";
    facing?: "user" | "environment";
  };
  associatedWith?: {
    entityType: "patient" | "care_plan" | "medication" | "appointment" | "incident";
    entityId: string;
    entityName: string;
  };
  tags: string[];
  processing?: {
    status: "pending" | "processing" | "completed" | "failed";
    ocrText?: string;
    qrData?: string;
    analysis?: string;
  };
}

interface CameraSettings {
  defaultQuality: "low" | "medium" | "high";
  preferredFacing: "user" | "environment" | "auto";
  enableLocation: boolean;
  autoUpload: boolean;
  compressionLevel: number; // 0-100
  maxFileSize: number; // in MB
  allowedFormats: string[];
  scanSettings: {
    enableOCR: boolean;
    enableQRScanning: boolean;
    autoEnhancement: boolean;
    languageOCR: string;
  };
}

interface DocumentScan {
  id: string;
  originalImageId: string;
  processedImageUrl: string;
  documentType: "prescription" | "insurance_card" | "id_document" | "medical_report" | "other";
  ocrText: string;
  extractedData: Record<string, any>;
  confidence: number;
  processingDate: string;
  verified: boolean;
}

export default function CameraIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [currentStream, setCurrentStream] = useState<MediaStream | null>(null);
  const [captureMode, setCaptureMode] = useState<"photo" | "video" | "scan">("photo");
  const [isRecording, setIsRecording] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<CapturedMedia | null>(null);
  const [currentFacing, setCurrentFacing] = useState<"user" | "environment">("environment");

  // Check camera support
  const [cameraSupported] = useState(
    'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices
  );

  // Fetch captured media
  const { data: capturedMedia = [], isLoading: mediaLoading } = useQuery({
    queryKey: ["/api/mobile/camera/media"],
    queryFn: () => apiRequest("GET", "/api/mobile/camera/media").then(res => res.json())
  });

  // Fetch camera settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/mobile/camera/settings"],
    queryFn: () => apiRequest("GET", "/api/mobile/camera/settings").then(res => res.json())
  });

  // Fetch document scans
  const { data: documentScans = [], isLoading: scansLoading } = useQuery({
    queryKey: ["/api/mobile/camera/document-scans"],
    queryFn: () => apiRequest("GET", "/api/mobile/camera/document-scans").then(res => res.json())
  });

  // Upload media mutation
  const uploadMediaMutation = useMutation({
    mutationFn: (mediaData: FormData) =>
      apiRequest("POST", "/api/mobile/camera/upload", mediaData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/camera/media"] });
      toast({
        title: "Media Uploaded",
        description: "Photo/video has been uploaded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Upload Failed",
        description: "Failed to upload media. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Process document mutation
  const processDocumentMutation = useMutation({
    mutationFn: (documentData: any) =>
      apiRequest("POST", "/api/mobile/camera/process-document", documentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/camera/document-scans"] });
      toast({
        title: "Document Processed",
        description: "Document has been processed and text extracted.",
      });
    },
    onError: () => {
      toast({
        title: "Processing Failed",
        description: "Failed to process document. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockCapturedMedia: CapturedMedia[] = [
    {
      id: "1",
      type: "photo",
      filename: "patient_wound_photo.jpg",
      size: 2048576,
      mimeType: "image/jpeg",
      url: "/uploads/patient_wound_photo.jpg",
      thumbnailUrl: "/uploads/thumbs/patient_wound_photo.jpg",
      captureDate: "2025-01-11T14:30:00Z",
      capturedBy: "Nurse Anita Desai",
      metadata: {
        width: 1920,
        height: 1080,
        deviceInfo: "iPhone 12 Pro",
        quality: "high",
        facing: "environment"
      },
      associatedWith: {
        entityType: "patient",
        entityId: "patient_123",
        entityName: "Ramesh Patel"
      },
      tags: ["wound", "progress", "treatment"],
      processing: {
        status: "completed",
        analysis: "Wound healing progressing well, reduced inflammation observed"
      }
    },
    {
      id: "2",
      type: "document_scan",
      filename: "prescription_scan.jpg",
      size: 1536000,
      mimeType: "image/jpeg",
      url: "/uploads/prescription_scan.jpg",
      thumbnailUrl: "/uploads/thumbs/prescription_scan.jpg",
      captureDate: "2025-01-11T10:15:00Z",
      capturedBy: "Dr. Priya Sharma",
      metadata: {
        width: 1200,
        height: 1600,
        quality: "high",
        facing: "environment"
      },
      associatedWith: {
        entityType: "medication",
        entityId: "med_456",
        entityName: "Diabetes Medication"
      },
      tags: ["prescription", "medication", "diabetes"],
      processing: {
        status: "completed",
        ocrText: "Patient: Ramesh Patel\nMedication: Metformin 500mg\nDosage: Twice daily with meals\nQuantity: 60 tablets"
      }
    },
    {
      id: "3",
      type: "video",
      filename: "exercise_demonstration.mp4",
      size: 15728640,
      mimeType: "video/mp4",
      url: "/uploads/exercise_demonstration.mp4",
      thumbnailUrl: "/uploads/thumbs/exercise_demonstration.jpg",
      captureDate: "2025-01-10T16:45:00Z",
      capturedBy: "Physical Therapist",
      metadata: {
        width: 1280,
        height: 720,
        duration: 45,
        quality: "medium",
        facing: "environment"
      },
      associatedWith: {
        entityType: "care_plan",
        entityId: "plan_789",
        entityName: "Post-Surgery Rehabilitation"
      },
      tags: ["exercise", "rehabilitation", "demonstration"]
    }
  ];

  const mockDocumentScans: DocumentScan[] = [
    {
      id: "1",
      originalImageId: "2",
      processedImageUrl: "/uploads/processed/prescription_scan.jpg",
      documentType: "prescription",
      ocrText: "Patient: Ramesh Patel\nMedication: Metformin 500mg\nDosage: Twice daily with meals\nQuantity: 60 tablets\nDoctor: Dr. Priya Sharma\nDate: 2025-01-11",
      extractedData: {
        patientName: "Ramesh Patel",
        medication: "Metformin",
        dosage: "500mg",
        frequency: "Twice daily with meals",
        quantity: "60 tablets",
        doctor: "Dr. Priya Sharma",
        date: "2025-01-11"
      },
      confidence: 0.95,
      processingDate: "2025-01-11T10:20:00Z",
      verified: true
    }
  ];

  const mockSettings: CameraSettings = {
    defaultQuality: "high",
    preferredFacing: "environment",
    enableLocation: false,
    autoUpload: true,
    compressionLevel: 80,
    maxFileSize: 10,
    allowedFormats: ["image/jpeg", "image/png", "video/mp4"],
    scanSettings: {
      enableOCR: true,
      enableQRScanning: true,
      autoEnhancement: true,
      languageOCR: "eng"
    }
  };

  const displayMedia = capturedMedia.length > 0 ? capturedMedia : mockCapturedMedia;
  const displayScans = documentScans.length > 0 ? documentScans : mockDocumentScans;
  const displaySettings = settings || mockSettings;

  // Start camera
  const startCamera = useCallback(async () => {
    try {
      const constraints = {
        video: {
          facingMode: currentFacing,
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: captureMode === 'video'
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      setCurrentStream(stream);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      
      setIsCameraActive(true);
      
      toast({
        title: "Camera Started",
        description: "Camera is now active and ready for capture.",
      });
    } catch (error) {
      console.error('Error starting camera:', error);
      toast({
        title: "Camera Error",
        description: "Failed to start camera. Please check permissions.",
        variant: "destructive",
      });
    }
  }, [currentFacing, captureMode]);

  // Stop camera
  const stopCamera = useCallback(() => {
    if (currentStream) {
      currentStream.getTracks().forEach(track => track.stop());
      setCurrentStream(null);
    }
    setIsCameraActive(false);
    setIsRecording(false);
  }, [currentStream]);

  // Capture photo
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    if (!context) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    context.drawImage(video, 0, 0);

    canvas.toBlob((blob) => {
      if (blob) {
        const formData = new FormData();
        formData.append('file', blob, `photo_${Date.now()}.jpg`);
        formData.append('type', 'photo');
        formData.append('captureMode', captureMode);
        
        uploadMediaMutation.mutate(formData);
      }
    }, 'image/jpeg', 0.9);

    toast({
      title: "Photo Captured",
      description: "Photo has been captured successfully.",
    });
  }, [captureMode, uploadMediaMutation]);

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', file.type.startsWith('video/') ? 'video' : 'photo');
    
    uploadMediaMutation.mutate(formData);
  };

  // Switch camera facing
  const switchFacing = () => {
    const newFacing = currentFacing === 'user' ? 'environment' : 'user';
    setCurrentFacing(newFacing);
    
    if (isCameraActive) {
      stopCamera();
      setTimeout(() => {
        setCurrentFacing(newFacing);
        startCamera();
      }, 100);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "photo": return <Image className="h-4 w-4" />;
      case "video": return <Video className="h-4 w-4" />;
      case "document_scan": return <Scan className="h-4 w-4" />;
      case "qr_scan": return <QrCode className="h-4 w-4" />;
      default: return <Camera className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "processing": return "bg-blue-100 text-blue-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header with Camera Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Camera Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">Capture photos, videos, and scan documents for healthcare documentation</p>
        </div>
        <div className="flex gap-2">
          {!isCameraActive ? (
            <Button onClick={startCamera} disabled={!cameraSupported}>
              <Camera className="h-4 w-4 mr-2" />
              Start Camera
            </Button>
          ) : (
            <Button onClick={stopCamera} variant="outline">
              <CameraOff className="h-4 w-4 mr-2" />
              Stop Camera
            </Button>
          )}
          
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*,video/*"
            className="hidden"
          />
          <Button 
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </Button>
          
          <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Camera Settings</DialogTitle>
                <DialogDescription>
                  Configure camera and capture preferences
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Default Quality</Label>
                  <Select defaultValue={displaySettings.defaultQuality}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Preferred Camera</Label>
                  <Select defaultValue={displaySettings.preferredFacing}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="environment">Back Camera</SelectItem>
                      <SelectItem value="user">Front Camera</SelectItem>
                      <SelectItem value="auto">Auto</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Max File Size (MB)</Label>
                  <Input type="number" defaultValue={displaySettings.maxFileSize} />
                </div>
                
                <div>
                  <Label>Compression Level (%)</Label>
                  <Input type="number" min="1" max="100" defaultValue={displaySettings.compressionLevel} />
                </div>
                
                <div className="space-y-3">
                  <Label>Document Scanning</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Enable OCR</Label>
                      <input type="checkbox" defaultChecked={displaySettings.scanSettings.enableOCR} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Enable QR Scanning</Label>
                      <input type="checkbox" defaultChecked={displaySettings.scanSettings.enableQRScanning} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Auto Enhancement</Label>
                      <input type="checkbox" defaultChecked={displaySettings.scanSettings.autoEnhancement} />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowSettingsDialog(false)}>
                  Save Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Camera Not Supported Alert */}
      {!cameraSupported && (
        <Alert className="border-orange-200 bg-orange-50">
          <CameraOff className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-800">Camera Not Supported</AlertTitle>
          <AlertDescription className="text-orange-700">
            Camera access is not available in this browser. Please use a modern browser or mobile device.
          </AlertDescription>
        </Alert>
      )}

      {/* Camera Interface */}
      {isCameraActive && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Camera</span>
              <div className="flex items-center gap-2">
                <Select value={captureMode} onValueChange={(value: any) => setCaptureMode(value)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="photo">Photo</SelectItem>
                    <SelectItem value="video">Video</SelectItem>
                    <SelectItem value="scan">Document Scan</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative bg-black rounded-lg overflow-hidden">
              <video
                ref={videoRef}
                className="w-full h-64 sm:h-96 object-cover"
                autoPlay
                muted
                playsInline
              />
              <canvas ref={canvasRef} className="hidden" />
              
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex items-center gap-4">
                <Button 
                  size="lg"
                  onClick={capturePhoto}
                  className="rounded-full w-16 h-16 p-0"
                >
                  <Camera className="h-6 w-6" />
                </Button>
                
                <Button 
                  variant="outline"
                  onClick={switchFacing}
                  className="rounded-full w-12 h-12 p-0"
                >
                  <FlipHorizontal className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="absolute top-4 right-4">
                <Badge className={currentFacing === 'user' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}>
                  {currentFacing === 'user' ? 'Front' : 'Back'} Camera
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Media Management Tabs */}
      <Tabs defaultValue="gallery" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="gallery">Media Gallery</TabsTrigger>
          <TabsTrigger value="document-scans">Document Scans</TabsTrigger>
          <TabsTrigger value="processing">Processing Queue</TabsTrigger>
        </TabsList>

        {/* Media Gallery */}
        <TabsContent value="gallery" className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {mediaLoading ? (
              <div className="col-span-full text-center py-8">Loading media...</div>
            ) : displayMedia.length === 0 ? (
              <div className="col-span-full text-center py-8">
                <Camera className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No media captured</h3>
                <p className="text-gray-500 mb-4">Start capturing photos and videos for documentation</p>
                <Button onClick={startCamera} disabled={!cameraSupported}>
                  <Camera className="h-4 w-4 mr-2" />
                  Start Camera
                </Button>
              </div>
            ) : (
              displayMedia.map((media) => (
                <Card key={media.id} className="overflow-hidden">
                  <div className="relative aspect-square">
                    {media.type === 'video' ? (
                      <video 
                        src={media.url} 
                        className="w-full h-full object-cover"
                        controls={false}
                        muted
                      />
                    ) : (
                      <img 
                        src={media.thumbnailUrl || media.url} 
                        alt={media.filename}
                        className="w-full h-full object-cover"
                      />
                    )}
                    
                    <div className="absolute top-2 left-2">
                      <Badge variant="outline" className="bg-white/90">
                        {getTypeIcon(media.type)}
                        <span className="ml-1 text-xs">{media.type}</span>
                      </Badge>
                    </div>
                    
                    {media.type === 'video' && media.metadata.duration && (
                      <div className="absolute bottom-2 right-2">
                        <Badge className="bg-black/70 text-white">
                          {Math.floor(media.metadata.duration / 60)}:{(media.metadata.duration % 60).toString().padStart(2, '0')}
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  <CardContent className="p-4">
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm truncate">{media.filename}</h4>
                      
                      <div className="flex items-center justify-between text-xs text-gray-600">
                        <span>{formatFileSize(media.size)}</span>
                        <span>{new Date(media.captureDate).toLocaleDateString()}</span>
                      </div>
                      
                      {media.associatedWith && (
                        <div className="text-xs">
                          <Badge variant="outline" className="text-xs">
                            {media.associatedWith.entityType}: {media.associatedWith.entityName}
                          </Badge>
                        </div>
                      )}
                      
                      {media.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {media.tags.slice(0, 2).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {media.tags.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{media.tags.length - 2}
                            </Badge>
                          )}
                        </div>
                      )}
                      
                      {media.processing && (
                        <Badge className={getStatusColor(media.processing.status)}>
                          {media.processing.status}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex gap-1 mt-3">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedMedia(media);
                          setShowPreviewDialog(true);
                        }}
                      >
                        <Eye className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Download className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Document Scans */}
        <TabsContent value="document-scans" className="space-y-4">
          <div className="space-y-4">
            {scansLoading ? (
              <div className="text-center py-8">Loading document scans...</div>
            ) : displayScans.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Scan className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No document scans</h3>
                  <p className="text-gray-500 mb-4">Scan documents to extract text and data automatically</p>
                  <Button onClick={() => setCaptureMode('scan')}>
                    <Scan className="h-4 w-4 mr-2" />
                    Start Document Scanning
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayScans.map((scan) => (
                <Card key={scan.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <div className="w-24 h-32 bg-gray-100 rounded border flex-shrink-0">
                        <img 
                          src={scan.processedImageUrl} 
                          alt="Document scan"
                          className="w-full h-full object-cover rounded"
                        />
                      </div>
                      
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-medium capitalize">{scan.documentType.replace('_', ' ')}</h4>
                          <Badge className={scan.verified ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
                            {scan.verified ? "Verified" : "Pending Verification"}
                          </Badge>
                          <Badge variant="outline">
                            {Math.round(scan.confidence * 100)}% confidence
                          </Badge>
                        </div>
                        
                        <div>
                          <h5 className="font-medium text-sm mb-2">Extracted Text:</h5>
                          <div className="bg-gray-50 p-3 rounded text-sm max-h-32 overflow-y-auto">
                            {scan.ocrText}
                          </div>
                        </div>
                        
                        {Object.keys(scan.extractedData).length > 0 && (
                          <div>
                            <h5 className="font-medium text-sm mb-2">Structured Data:</h5>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                              {Object.entries(scan.extractedData).map(([key, value]) => (
                                <div key={key} className="flex justify-between">
                                  <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                                  <span className="font-medium">{String(value)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-600">
                          Processed: {new Date(scan.processingDate).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-4 pt-4 border-t">
                      <Button size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View Original
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit Data
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Export
                      </Button>
                      {!scan.verified && (
                        <Button variant="outline" size="sm">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Verify
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Processing Queue */}
        <TabsContent value="processing" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Zap className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Processing Queue</h3>
              <p className="text-gray-500">Media processing status and queue management</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Preview Dialog */}
      <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{selectedMedia?.filename}</DialogTitle>
            <DialogDescription>
              {selectedMedia?.type} • {selectedMedia && formatFileSize(selectedMedia.size)} • 
              {selectedMedia && new Date(selectedMedia.captureDate).toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          {selectedMedia && (
            <div className="space-y-4">
              <div className="flex justify-center">
                {selectedMedia.type === 'video' ? (
                  <video 
                    src={selectedMedia.url} 
                    controls
                    className="max-w-full max-h-96 rounded"
                  />
                ) : (
                  <img 
                    src={selectedMedia.url} 
                    alt={selectedMedia.filename}
                    className="max-w-full max-h-96 rounded object-contain"
                  />
                )}
              </div>
              
              {selectedMedia.processing?.ocrText && (
                <div>
                  <h4 className="font-medium mb-2">Extracted Text:</h4>
                  <div className="bg-gray-50 p-3 rounded text-sm max-h-32 overflow-y-auto">
                    {selectedMedia.processing.ocrText}
                  </div>
                </div>
              )}
              
              {selectedMedia.associatedWith && (
                <div>
                  <h4 className="font-medium mb-2">Associated With:</h4>
                  <Badge>
                    {selectedMedia.associatedWith.entityType}: {selectedMedia.associatedWith.entityName}
                  </Badge>
                </div>
              )}
              
              {selectedMedia.tags.length > 0 && (
                <div>
                  <h4 className="font-medium mb-2">Tags:</h4>
                  <div className="flex flex-wrap gap-1">
                    {selectedMedia.tags.map((tag) => (
                      <Badge key={tag} variant="outline">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPreviewDialog(false)}>
              Close
            </Button>
            <Button>
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}