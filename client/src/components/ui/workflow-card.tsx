import { ReactNode, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { 
  ChevronRight, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  User, 
  Calendar,
  MapPin,
  FileText,
  Phone,
  Mail,
  MoreVertical,
  Edit,
  Eye,
  Trash2
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface WorkflowStep {
  id: string;
  title: string;
  description?: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  assignee?: string;
  dueDate?: string;
  duration?: string;
}

interface WorkflowCardProps {
  id: string;
  title: string;
  description?: string;
  type: 'referral' | 'assessment' | 'care_plan' | 'visit' | 'invoice';
  status: 'new' | 'in_progress' | 'completed' | 'overdue' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  client?: {
    name: string;
    age?: number;
    location?: string;
    phone?: string;
    email?: string;
  };
  assignee?: {
    name: string;
    role: string;
    avatar?: string;
  };
  createdAt: string;
  dueDate?: string;
  progress?: number;
  steps?: WorkflowStep[];
  tags?: string[];
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onAssign?: () => void;
}

export function WorkflowCard({
  id,
  title,
  description,
  type,
  status,
  priority,
  client,
  assignee,
  createdAt,
  dueDate,
  progress,
  steps,
  tags,
  onView,
  onEdit,
  onDelete,
  onAssign
}: WorkflowCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const typeConfig = {
    referral: { color: 'bg-blue-100 text-blue-700 border-blue-200', label: 'Referral' },
    assessment: { color: 'bg-purple-100 text-purple-700 border-purple-200', label: 'Assessment' },
    care_plan: { color: 'bg-green-100 text-green-700 border-green-200', label: 'Care Plan' },
    visit: { color: 'bg-orange-100 text-orange-700 border-orange-200', label: 'Visit' },
    invoice: { color: 'bg-yellow-100 text-yellow-700 border-yellow-200', label: 'Invoice' },
  };

  const statusConfig = {
    new: { color: 'bg-blue-100 text-blue-700', icon: Clock },
    in_progress: { color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    completed: { color: 'bg-green-100 text-green-700', icon: CheckCircle },
    overdue: { color: 'bg-red-100 text-red-700', icon: AlertCircle },
    cancelled: { color: 'bg-gray-100 text-gray-700', icon: AlertCircle },
  };

  const priorityConfig = {
    low: { color: 'bg-gray-100 text-gray-600', label: 'Low' },
    medium: { color: 'bg-blue-100 text-blue-600', label: 'Medium' },
    high: { color: 'bg-orange-100 text-orange-600', label: 'High' },
    urgent: { color: 'bg-red-100 text-red-600', label: 'Urgent' },
  };

  const StatusIcon = statusConfig[status].icon;

  return (
    <Card className="hover:shadow-lg transition-all duration-200 border-l-4 border-l-blue-500">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-2 mb-2">
              <Badge className={`text-xs ${typeConfig[type].color}`}>
                {typeConfig[type].label}
              </Badge>
              <Badge className={`text-xs ${statusConfig[status].color}`}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {status.replace('_', ' ').toUpperCase()}
              </Badge>
              <Badge className={`text-xs ${priorityConfig[priority].color}`}>
                {priorityConfig[priority].label}
              </Badge>
            </div>
            
            <CardTitle className="text-lg font-semibold text-gray-900 mb-1">
              {title}
            </CardTitle>
            
            {description && (
              <CardDescription className="text-sm text-gray-600">
                {description}
              </CardDescription>
            )}
          </div>
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onView && (
                <DropdownMenuItem onClick={onView}>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
              )}
              {onEdit && (
                <DropdownMenuItem onClick={onEdit}>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit
                </DropdownMenuItem>
              )}
              {onAssign && (
                <DropdownMenuItem onClick={onAssign}>
                  <User className="w-4 h-4 mr-2" />
                  Assign
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              {onDelete && (
                <DropdownMenuItem onClick={onDelete} className="text-red-600">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Client Information */}
        {client && (
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-gray-900">{client.name}</p>
                <div className="flex items-center space-x-4 text-sm text-gray-500">
                  {client.age && <span>Age: {client.age}</span>}
                  {client.location && (
                    <span className="flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {client.location}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex space-x-1">
                {client.phone && (
                  <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
                    <Phone className="w-3 h-3" />
                  </Button>
                )}
                {client.email && (
                  <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
                    <Mail className="w-3 h-3" />
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Progress */}
        {progress !== undefined && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Progress</span>
              <span className="font-medium">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>
        )}

        {/* Assignee */}
        {assignee && (
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center">
              <User className="w-3 h-3 text-gray-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-900">{assignee.name}</p>
              <p className="text-xs text-gray-500">{assignee.role}</p>
            </div>
          </div>
        )}

        {/* Dates */}
        <div className="flex items-center justify-between text-sm text-gray-500">
          <div className="flex items-center space-x-1">
            <Calendar className="w-3 h-3" />
            <span>Created: {new Date(createdAt).toLocaleDateString()}</span>
          </div>
          {dueDate && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3 h-3" />
              <span>Due: {new Date(dueDate).toLocaleDateString()}</span>
            </div>
          )}
        </div>

        {/* Tags */}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {tags.map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Workflow Steps */}
        {steps && steps.length > 0 && (
          <div className="space-y-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full justify-between p-0 h-auto"
            >
              <span className="text-sm font-medium">Workflow Steps ({steps.length})</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${isExpanded ? 'rotate-90' : ''}`} />
            </Button>
            
            {isExpanded && (
              <div className="space-y-2 pl-4 border-l-2 border-gray-200">
                {steps.map((step, index) => (
                  <div key={step.id} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          step.status === 'completed' ? 'bg-green-500' :
                          step.status === 'in_progress' ? 'bg-yellow-500' :
                          step.status === 'blocked' ? 'bg-red-500' : 'bg-gray-300'
                        }`} />
                        <span className="text-sm font-medium">{step.title}</span>
                      </div>
                      {step.duration && (
                        <span className="text-xs text-gray-500">{step.duration}</span>
                      )}
                    </div>
                    {step.description && (
                      <p className="text-xs text-gray-600 ml-4">{step.description}</p>
                    )}
                    {step.assignee && (
                      <p className="text-xs text-gray-500 ml-4">
                        Assigned to: {step.assignee}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex space-x-2 pt-2">
          {onView && (
            <Button variant="outline" size="sm" onClick={onView}>
              <Eye className="w-3 h-3 mr-1" />
              View
            </Button>
          )}
          {onEdit && (
            <Button variant="outline" size="sm" onClick={onEdit}>
              <Edit className="w-3 h-3 mr-1" />
              Edit
            </Button>
          )}
          {onAssign && (
            <Button variant="outline" size="sm" onClick={onAssign}>
              <User className="w-3 h-3 mr-1" />
              Assign
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}