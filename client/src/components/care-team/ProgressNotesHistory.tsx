import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, FileText, User, Clock, AlertTriangle } from "lucide-react";
import { useState } from "react";

interface ProgressNote {
  id: number;
  clientName: string;
  date: string;
  time: string;
  careProvider: string;
  visitType: string;
  careProvided: string[];
  clientCondition: {
    mood: string;
    painLevel: string;
    mobility: string;
    compliance: string;
  };
  notes: string;
  riskNoted: string[];
  followUpActions: string[];
  incidents: boolean;
}

interface ProgressNotesHistoryProps {
  clientId?: string;
  limit?: number;
}

export function ProgressNotesHistory({ clientId, limit = 10 }: ProgressNotesHistoryProps) {
  // Sample progress notes data - in production, this would come from API
  const [progressNotes] = useState<ProgressNote[]>([
    {
      id: 1,
      clientName: "Mrs. Priya Sharma",
      date: "2025-08-07",
      time: "09:00 AM",
      careProvider: "Nurse Anjali Patel",
      visitType: "routine_visit",
      careProvided: ["Personal Care", "Medication Management", "Blood Pressure Monitoring"],
      clientCondition: {
        mood: "normal",
        painLevel: "mild",
        mobility: "stable",
        compliance: "followed"
      },
      notes: "Client in good spirits today. Blood pressure 130/85, slightly elevated but stable. Assisted with morning hygiene routine. Medication compliance excellent - all doses taken correctly. Client expressed gratitude for care and mentioned feeling more energetic. Home environment clean and safe.",
      riskNoted: [],
      followUpActions: ["none"],
      incidents: false
    },
    {
      id: 2,
      clientName: "Mrs. Priya Sharma", 
      date: "2025-08-06",
      time: "04:30 PM",
      careProvider: "Care Worker Meera Singh",
      visitType: "routine_visit",
      careProvided: ["Personal Care", "Meal Preparation", "Companionship"],
      clientCondition: {
        mood: "anxious",
        painLevel: "moderate",
        mobility: "atrisk",
        compliance: "partial"
      },
      notes: "Client seemed more anxious than usual, particularly about upcoming doctor's appointment. Complained of increased joint pain, especially in knees. Prepared evening meal - chicken soup and rice. Client ate approximately 60% of meal. Spent additional time providing reassurance about medical visit.",
      riskNoted: ["falls"],
      followUpActions: ["coordinator"],
      incidents: false
    },
    {
      id: 3,
      clientName: "Mr. Rajesh Kumar",
      date: "2025-08-07",
      time: "12:30 PM",
      careProvider: "Physiotherapist Dr. Rahul Joshi",
      visitType: "specialized_visit",
      careProvided: ["Physiotherapy", "Mobility Training", "Exercise Guidance"],
      clientCondition: {
        mood: "normal",
        painLevel: "mild",
        mobility: "stable",
        compliance: "followed"
      },
      notes: "Physiotherapy session focused on post-stroke recovery. Range of motion exercises completed successfully. Client showed improved strength in left arm - now able to lift 2kg weights. Walking with walker for 15 minutes without fatigue. Family member present and trained on home exercises.",
      riskNoted: [],
      followUpActions: ["none"],
      incidents: false
    },
    {
      id: 4,
      clientName: "Mrs. Sunita Devi",
      date: "2025-08-06",
      time: "06:00 PM",
      careProvider: "Care Worker Priya Verma",
      visitType: "routine_visit",
      careProvided: ["Personal Care", "Medication", "Safety Check"],
      clientCondition: {
        mood: "confused",
        painLevel: "none",
        mobility: "atrisk",
        compliance: "refused"
      },
      notes: "Client showed increased confusion during evening hours. Initially refused evening medications but accepted after gentle persuasion and explanation. Completed personal care routine with minimal resistance. Ensured all doors and windows properly secured. Left night light on for safety.",
      riskNoted: ["behavioural"],
      followUpActions: ["coordinator", "plan"],
      incidents: true
    }
  ]);

  const filteredNotes = clientId 
    ? progressNotes.filter(note => note.clientName.includes(clientId))
    : progressNotes.slice(0, limit);

  const getMoodBadgeColor = (mood: string) => {
    switch(mood) {
      case 'normal': return 'outline';
      case 'anxious': return 'secondary';
      case 'confused': return 'destructive';
      default: return 'outline';
    }
  };

  const getRiskBadgeColor = (hasRisk: boolean) => {
    return hasRisk ? 'destructive' : 'outline';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Progress Notes History
        </h3>
        {!clientId && (
          <Button variant="outline" size="sm">
            View All Notes
          </Button>
        )}
      </div>

      <div className="space-y-4">
        {filteredNotes.map((note) => (
          <Card key={note.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <User className="h-5 w-5 text-blue-600" />
                  <div>
                    <CardTitle className="text-base">{note.clientName}</CardTitle>
                    <div className="flex items-center text-sm text-gray-500 mt-1">
                      <Calendar className="h-4 w-4 mr-1" />
                      {note.date}
                      <Clock className="h-4 w-4 ml-3 mr-1" />
                      {note.time}
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={getMoodBadgeColor(note.clientCondition.mood)}>
                    {note.clientCondition.mood}
                  </Badge>
                  <Badge variant={getRiskBadgeColor(note.riskNoted.length > 0 || note.incidents)}>
                    {note.riskNoted.length > 0 || note.incidents ? 'Risk Noted' : 'No Risk'}
                  </Badge>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-gray-600 mb-2">
                  <strong>Care Provider:</strong> {note.careProvider} | <strong>Visit Type:</strong> {note.visitType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <strong>Care Provided:</strong>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {note.careProvided.map((service, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <strong>Client Condition:</strong>
                  <div className="grid grid-cols-2 gap-2 mt-1 text-xs">
                    <span>Mood: <Badge variant="outline" className="ml-1">{note.clientCondition.mood}</Badge></span>
                    <span>Pain: <Badge variant="outline" className="ml-1">{note.clientCondition.painLevel}</Badge></span>
                    <span>Mobility: <Badge variant="outline" className="ml-1">{note.clientCondition.mobility}</Badge></span>
                    <span>Compliance: <Badge variant="outline" className="ml-1">{note.clientCondition.compliance}</Badge></span>
                  </div>
                </div>
              </div>

              <div>
                <strong className="text-sm">Visit Notes:</strong>
                <p className="text-sm text-gray-700 mt-1 bg-gray-50 p-3 rounded-md">
                  {note.notes}
                </p>
              </div>

              {(note.riskNoted.length > 0 || note.incidents) && (
                <div className="border-t pt-3">
                  <div className="flex items-center text-sm text-orange-600">
                    <AlertTriangle className="h-4 w-4 mr-1" />
                    <strong>Risk/Incident Alert:</strong>
                  </div>
                  {note.riskNoted.length > 0 && (
                    <p className="text-sm mt-1">
                      <strong>Risks Noted:</strong> {note.riskNoted.join(', ')}
                    </p>
                  )}
                  {note.incidents && (
                    <p className="text-sm text-red-600">
                      <strong>Incident Reported:</strong> Yes - Refer to detailed incident report
                    </p>
                  )}
                </div>
              )}

              {note.followUpActions.length > 0 && !note.followUpActions.includes('none') && (
                <div className="border-t pt-3">
                  <p className="text-sm">
                    <strong>Follow-up Actions:</strong>
                  </p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {note.followUpActions.map((action, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {action === 'coordinator' ? 'Alert Coordinator' : 
                         action === 'plan' ? 'Review Care Plan' :
                         action === 'nurse' ? 'Schedule Nurse Visit' :
                         action === 'gp' ? 'Escalate to GP' : action}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredNotes.length === 0 && (
        <Card>
          <CardContent className="text-center py-8">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500">No progress notes found</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

export default ProgressNotesHistory;