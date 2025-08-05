import { ReactNode, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  MapPin, 
  Clock, 
  CheckCircle, 
  Camera, 
  Phone, 
  Navigation,
  AlertTriangle,
  User,
  FileText,
  Timer,
  Battery,
  Wifi,
  Signal,
  ArrowLeft,
  Plus,
  Send,
  Mic,
  Star
} from "lucide-react";

interface MobileHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  showLocationStatus?: boolean;
  batteryLevel?: number;
}

export function MobileHeader({ 
  title, 
  subtitle, 
  onBack, 
  showLocationStatus = true,
  batteryLevel = 85 
}: MobileHeaderProps) {
  return (
    <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
      {/* Status Bar */}
      <div className="bg-gray-900 text-white text-xs px-4 py-1 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <span>9:41 AM</span>
          {showLocationStatus && (
            <div className="flex items-center space-x-1">
              <MapPin className="w-3 h-3" />
              <span>GPS Active</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-1">
          <Signal className="w-3 h-3" />
          <Wifi className="w-3 h-3" />
          <div className="flex items-center space-x-1">
            <Battery className="w-3 h-3" />
            <span>{batteryLevel}%</span>
          </div>
        </div>
      </div>
      
      {/* Header */}
      <div className="px-4 py-3">
        <div className="flex items-center space-x-3">
          {onBack && (
            <Button variant="ghost" size="sm" onClick={onBack} className="p-1">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          )}
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
            {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

interface LocationCheckinProps {
  clientName: string;
  clientAddress: string;
  isCheckedIn: boolean;
  onCheckIn: () => void;
  onCheckOut: () => void;
  distance?: number;
  accuracy?: number;
}

export function LocationCheckin({
  clientName,
  clientAddress,
  isCheckedIn,
  onCheckIn,
  onCheckOut,
  distance = 0,
  accuracy = 5
}: LocationCheckinProps) {
  const isWithinRange = distance <= 50; // 50 meters

  return (
    <Card className="mx-4 mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base">{clientName}</CardTitle>
            <CardDescription className="text-sm flex items-center">
              <MapPin className="w-3 h-3 mr-1" />
              {clientAddress}
            </CardDescription>
          </div>
          <div className={`w-3 h-3 rounded-full ${isWithinRange ? 'bg-green-500' : 'bg-red-500'}`} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex justify-between text-sm">
            <span>Distance</span>
            <span className={isWithinRange ? 'text-green-600' : 'text-red-600'}>
              {distance}m away
            </span>
          </div>
          <div className="flex justify-between text-sm mt-1">
            <span>GPS Accuracy</span>
            <span className="text-gray-600">±{accuracy}m</span>
          </div>
        </div>
        
        {!isCheckedIn ? (
          <Button 
            onClick={onCheckIn}
            disabled={!isWithinRange}
            className="w-full bg-green-500 hover:bg-green-600 text-white"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Check In
            {!isWithinRange && " (Move closer)"}
          </Button>
        ) : (
          <Button 
            onClick={onCheckOut}
            className="w-full bg-red-500 hover:bg-red-600 text-white"
          >
            <MapPin className="w-4 h-4 mr-2" />
            Check Out
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

interface TaskChecklistProps {
  tasks: Array<{
    id: string;
    title: string;
    description?: string;
    completed: boolean;
    required: boolean;
    timeSpent?: number;
  }>;
  onTaskToggle: (taskId: string) => void;
  onAddNote: (taskId: string, note: string) => void;
}

export function TaskChecklist({ tasks, onTaskToggle, onAddNote }: TaskChecklistProps) {
  const [noteInputs, setNoteInputs] = useState<{ [key: string]: string }>({});
  const completedTasks = tasks.filter(t => t.completed).length;
  const totalTasks = tasks.length;
  const progressPercentage = (completedTasks / totalTasks) * 100;

  return (
    <Card className="mx-4 mb-4">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Care Tasks</CardTitle>
          <Badge variant="outline">
            {completedTasks}/{totalTasks}
          </Badge>
        </div>
        <Progress value={progressPercentage} className="h-2" />
      </CardHeader>
      <CardContent className="space-y-3">
        {tasks.map((task) => (
          <div key={task.id} className="space-y-2">
            <div 
              className={`flex items-start space-x-3 p-3 rounded-lg cursor-pointer transition-colors ${
                task.completed ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
              }`}
              onClick={() => onTaskToggle(task.id)}
            >
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center mt-0.5 ${
                task.completed 
                  ? 'bg-green-500 border-green-500' 
                  : task.required 
                    ? 'border-orange-500' 
                    : 'border-gray-300'
              }`}>
                {task.completed && <CheckCircle className="w-3 h-3 text-white" />}
              </div>
              <div className="flex-1">
                <div className="flex items-center space-x-2">
                  <p className={`font-medium ${task.completed ? 'text-green-700 line-through' : 'text-gray-900'}`}>
                    {task.title}
                  </p>
                  {task.required && !task.completed && (
                    <Badge variant="outline" className="text-xs text-orange-600 border-orange-200">
                      Required
                    </Badge>
                  )}
                </div>
                {task.description && (
                  <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                )}
                {task.timeSpent && (
                  <div className="flex items-center space-x-1 mt-1">
                    <Timer className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-500">{task.timeSpent} min</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Note input for completed tasks */}
            {task.completed && (
              <div className="ml-8 space-y-2">
                <Textarea
                  placeholder="Add notes about this task..."
                  value={noteInputs[task.id] || ''}
                  onChange={(e) => setNoteInputs(prev => ({ ...prev, [task.id]: e.target.value }))}
                  className="text-sm"
                  rows={2}
                />
                <Button
                  size="sm"
                  onClick={() => {
                    onAddNote(task.id, noteInputs[task.id] || '');
                    setNoteInputs(prev => ({ ...prev, [task.id]: '' }));
                  }}
                  disabled={!noteInputs[task.id]?.trim()}
                >
                  <Plus className="w-3 h-3 mr-1" />
                  Add Note
                </Button>
              </div>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

interface IncidentReportProps {
  onSubmit: (incident: {
    type: string;
    severity: string;
    description: string;
    photos?: File[];
    location?: { lat: number; lng: number };
  }) => void;
}

export function IncidentReport({ onSubmit }: IncidentReportProps) {
  const [incidentType, setIncidentType] = useState('');
  const [severity, setSeverity] = useState('');
  const [description, setDescription] = useState('');
  const [photos, setPhotos] = useState<File[]>([]);

  const incidentTypes = [
    'Medical Emergency',
    'Fall/Injury',
    'Medication Error',
    'Behavioral Incident',
    'Equipment Malfunction',
    'Safety Concern',
    'Other'
  ];

  const severityLevels = [
    { value: 'low', label: 'Low', color: 'text-green-600' },
    { value: 'medium', label: 'Medium', color: 'text-yellow-600' },
    { value: 'high', label: 'High', color: 'text-orange-600' },
    { value: 'critical', label: 'Critical', color: 'text-red-600' },
  ];

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setPhotos(Array.from(e.target.files));
    }
  };

  const handleSubmit = () => {
    if (!incidentType || !severity || !description.trim()) return;
    
    onSubmit({
      type: incidentType,
      severity,
      description,
      photos,
    });

    // Reset form
    setIncidentType('');
    setSeverity('');
    setDescription('');
    setPhotos([]);
  };

  return (
    <Card className="mx-4 mb-4">
      <CardHeader>
        <CardTitle className="text-lg text-red-600 flex items-center">
          <AlertTriangle className="w-5 h-5 mr-2" />
          Report Incident
        </CardTitle>
        <CardDescription>
          Document any incidents that occur during care delivery
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Incident Type *
          </label>
          <select
            value={incidentType}
            onChange={(e) => setIncidentType(e.target.value)}
            className="w-full p-2 border border-gray-300 rounded-md"
          >
            <option value="">Select incident type</option>
            {incidentTypes.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Severity Level *
          </label>
          <div className="grid grid-cols-2 gap-2">
            {severityLevels.map(level => (
              <Button
                key={level.value}
                variant={severity === level.value ? "default" : "outline"}
                size="sm"
                onClick={() => setSeverity(level.value)}
                className={severity === level.value ? level.color : ''}
              >
                {level.label}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Description *
          </label>
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe what happened, when, and any immediate actions taken..."
            rows={4}
          />
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Photos (Optional)
          </label>
          <div className="flex items-center space-x-2">
            <input
              type="file"
              accept="image/*"
              multiple
              capture="environment"
              onChange={handlePhotoCapture}
              className="hidden"
              id="photo-capture"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => document.getElementById('photo-capture')?.click()}
            >
              <Camera className="w-4 h-4 mr-2" />
              Take Photos
            </Button>
            {photos.length > 0 && (
              <Badge variant="outline">{photos.length} photo(s) selected</Badge>
            )}
          </div>
        </div>

        <div className="flex space-x-2 pt-4">
          <Button
            onClick={handleSubmit}
            disabled={!incidentType || !severity || !description.trim()}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white"
          >
            <Send className="w-4 h-4 mr-2" />
            Submit Report
          </Button>
          <Button variant="outline" onClick={() => window.location.href = 'tel:911'}>
            <Phone className="w-4 h-4 mr-2" />
            Emergency
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface ClientFeedbackProps {
  clientName: string;
  onSubmit: (feedback: {
    rating: number;
    comments: string;
    satisfaction: number;
  }) => void;
}

export function ClientFeedback({ clientName, onSubmit }: ClientFeedbackProps) {
  const [rating, setRating] = useState(0);
  const [satisfaction, setSatisfaction] = useState(0);
  const [comments, setComments] = useState('');

  const handleSubmit = () => {
    onSubmit({ rating, comments, satisfaction });
    setRating(0);
    setSatisfaction(0);
    setComments('');
  };

  return (
    <Card className="mx-4 mb-4">
      <CardHeader>
        <CardTitle className="text-base">Client Feedback</CardTitle>
        <CardDescription>Rate your visit with {clientName}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Overall Rating
          </label>
          <div className="flex space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Button
                key={star}
                variant="ghost"
                size="sm"
                onClick={() => setRating(star)}
                className="p-1"
              >
                <Star 
                  className={`w-6 h-6 ${star <= rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} 
                />
              </Button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Client Satisfaction (1-10)
          </label>
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-500">1</span>
            <input
              type="range"
              min="1"
              max="10"
              value={satisfaction}
              onChange={(e) => setSatisfaction(parseInt(e.target.value))}
              className="flex-1"
            />
            <span className="text-sm text-gray-500">10</span>
            <Badge variant="outline" className="ml-2">{satisfaction}</Badge>
          </div>
        </div>

        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Comments
          </label>
          <Textarea
            value={comments}
            onChange={(e) => setComments(e.target.value)}
            placeholder="Any additional feedback or notes..."
            rows={3}
          />
        </div>

        <Button
          onClick={handleSubmit}
          disabled={rating === 0 || satisfaction === 0}
          className="w-full"
        >
          Submit Feedback
        </Button>
      </CardContent>
    </Card>
  );
}