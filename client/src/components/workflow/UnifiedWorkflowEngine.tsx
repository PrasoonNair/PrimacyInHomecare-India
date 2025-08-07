import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Workflow,
  GitBranch,
  CheckCircle2,
  Clock,
  AlertTriangle,
  ArrowRight,
  Zap,
  Activity,
  Target,
  TrendingUp
} from 'lucide-react';

interface WorkflowStep {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'blocked';
  assignee?: string;
  duration?: string;
  automatable?: boolean;
  dependencies?: string[];
}

interface WorkflowProcess {
  id: string;
  name: string;
  type: 'referral' | 'assessment' | 'care_plan' | 'billing' | 'review';
  priority: 'critical' | 'high' | 'medium' | 'low';
  currentStep: number;
  totalSteps: number;
  progress: number;
  estimatedCompletion: string;
  steps: WorkflowStep[];
  slaStatus: 'on_track' | 'at_risk' | 'breached';
  automationEnabled: boolean;
}

interface UnifiedWorkflowEngineProps {
  role: string;
  userId?: string;
  showAutomation?: boolean;
}

// Role-specific workflow configurations
const getWorkflowsForRole = (role: string): WorkflowProcess[] => {
  const workflows: WorkflowProcess[] = [];

  switch (role) {
    case 'general_manager':
      workflows.push(
        {
          id: 'gm-workflow-1',
          name: 'District Expansion Approval',
          type: 'review',
          priority: 'high',
          currentStep: 2,
          totalSteps: 5,
          progress: 40,
          estimatedCompletion: '2 days',
          slaStatus: 'on_track',
          automationEnabled: true,
          steps: [
            { id: '1', name: 'Market Analysis', status: 'completed' },
            { id: '2', name: 'Financial Review', status: 'in_progress' },
            { id: '3', name: 'Resource Planning', status: 'pending', automatable: true },
            { id: '4', name: 'Risk Assessment', status: 'pending' },
            { id: '5', name: 'Final Approval', status: 'pending' }
          ]
        },
        {
          id: 'gm-workflow-2',
          name: 'Quarterly Performance Review',
          type: 'review',
          priority: 'medium',
          currentStep: 3,
          totalSteps: 4,
          progress: 75,
          estimatedCompletion: '1 day',
          slaStatus: 'on_track',
          automationEnabled: false,
          steps: [
            { id: '1', name: 'Data Collection', status: 'completed', automatable: true },
            { id: '2', name: 'KPI Analysis', status: 'completed', automatable: true },
            { id: '3', name: 'Report Generation', status: 'in_progress' },
            { id: '4', name: 'Board Presentation', status: 'pending' }
          ]
        }
      );
      break;

    case 'administrator':
      workflows.push(
        {
          id: 'admin-workflow-1',
          name: 'Staff Onboarding Process',
          type: 'referral',
          priority: 'high',
          currentStep: 3,
          totalSteps: 6,
          progress: 50,
          estimatedCompletion: '3 days',
          slaStatus: 'on_track',
          automationEnabled: true,
          steps: [
            { id: '1', name: 'Document Verification', status: 'completed' },
            { id: '2', name: 'Background Check', status: 'completed' },
            { id: '3', name: 'Training Schedule', status: 'in_progress', automatable: true },
            { id: '4', name: 'System Access Setup', status: 'pending', automatable: true },
            { id: '5', name: 'District Assignment', status: 'pending' },
            { id: '6', name: 'First Day Orientation', status: 'pending' }
          ]
        }
      );
      break;

    case 'implementor':
      workflows.push(
        {
          id: 'impl-workflow-1',
          name: 'Client Assessment - Mrs. Patel',
          type: 'assessment',
          priority: 'critical',
          currentStep: 2,
          totalSteps: 5,
          progress: 40,
          estimatedCompletion: 'Today',
          slaStatus: 'at_risk',
          automationEnabled: true,
          steps: [
            { id: '1', name: 'Initial Contact', status: 'completed' },
            { id: '2', name: 'Home Visit', status: 'in_progress' },
            { id: '3', name: 'Health Assessment', status: 'pending' },
            { id: '4', name: 'Care Plan Draft', status: 'pending', automatable: true },
            { id: '5', name: 'Family Approval', status: 'pending' }
          ]
        }
      );
      break;

    case 'care_team_member':
      workflows.push(
        {
          id: 'care-workflow-1',
          name: 'Daily Care Routine',
          type: 'care_plan',
          priority: 'high',
          currentStep: 4,
          totalSteps: 8,
          progress: 50,
          estimatedCompletion: '4 hours',
          slaStatus: 'on_track',
          automationEnabled: false,
          steps: [
            { id: '1', name: 'Check-in', status: 'completed' },
            { id: '2', name: 'Medication Admin', status: 'completed' },
            { id: '3', name: 'Vitals Check', status: 'completed' },
            { id: '4', name: 'Personal Care', status: 'in_progress' },
            { id: '5', name: 'Meal Prep', status: 'pending' },
            { id: '6', name: 'Exercise Session', status: 'pending' },
            { id: '7', name: 'Documentation', status: 'pending', automatable: true },
            { id: '8', name: 'Check-out', status: 'pending' }
          ]
        }
      );
      break;

    default:
      workflows.push(
        {
          id: 'default-workflow-1',
          name: 'Standard Process',
          type: 'referral',
          priority: 'medium',
          currentStep: 1,
          totalSteps: 3,
          progress: 33,
          estimatedCompletion: '2 days',
          slaStatus: 'on_track',
          automationEnabled: false,
          steps: [
            { id: '1', name: 'Initiation', status: 'in_progress' },
            { id: '2', name: 'Processing', status: 'pending' },
            { id: '3', name: 'Completion', status: 'pending' }
          ]
        }
      );
  }

  return workflows;
};

export default function UnifiedWorkflowEngine({ 
  role, 
  userId,
  showAutomation = true 
}: UnifiedWorkflowEngineProps) {
  const [workflows, setWorkflows] = useState<WorkflowProcess[]>([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState<string | null>(null);
  const [automatingSteps, setAutomatingSteps] = useState<Set<string>>(new Set());

  useEffect(() => {
    setWorkflows(getWorkflowsForRole(role));
  }, [role]);

  const getStatusIcon = (status: WorkflowStep['status']) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-blue-600 animate-pulse" />;
      case 'pending': return <Clock className="w-4 h-4 text-gray-400" />;
      case 'blocked': return <AlertTriangle className="w-4 h-4 text-red-600" />;
    }
  };

  const getSLAColor = (status: WorkflowProcess['slaStatus']) => {
    switch (status) {
      case 'on_track': return 'text-green-600 bg-green-50';
      case 'at_risk': return 'text-yellow-600 bg-yellow-50';
      case 'breached': return 'text-red-600 bg-red-50';
    }
  };

  const getPriorityColor = (priority: WorkflowProcess['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-gray-500';
    }
  };

  const handleAutomateStep = async (workflowId: string, stepId: string) => {
    const key = `${workflowId}-${stepId}`;
    setAutomatingSteps(prev => new Set(Array.from(prev).concat(key)));
    
    // Simulate automation
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Update workflow step status
    setWorkflows(prev => prev.map(wf => {
      if (wf.id === workflowId) {
        return {
          ...wf,
          steps: wf.steps.map(step => 
            step.id === stepId ? { ...step, status: 'completed' as const } : step
          ),
          currentStep: wf.currentStep + 1,
          progress: Math.min(100, ((wf.currentStep + 1) / wf.totalSteps) * 100)
        };
      }
      return wf;
    }));
    
    setAutomatingSteps(prev => {
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      {/* Workflow Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Workflows</p>
                <p className="text-2xl font-bold">{workflows.length}</p>
              </div>
              <Workflow className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Automation Rate</p>
                <p className="text-2xl font-bold">
                  {Math.round(workflows.filter(w => w.automationEnabled).length / workflows.length * 100)}%
                </p>
              </div>
              <Zap className="w-8 h-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">SLA Compliance</p>
                <p className="text-2xl font-bold">
                  {Math.round(workflows.filter(w => w.slaStatus === 'on_track').length / workflows.length * 100)}%
                </p>
              </div>
              <Target className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Workflows */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <GitBranch className="w-5 h-5 mr-2" />
            Active Workflows
          </CardTitle>
          <CardDescription>
            Track and manage your workflow processes
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {workflows.map((workflow) => (
            <div
              key={workflow.id}
              className="border rounded-lg p-4 hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => setSelectedWorkflow(
                selectedWorkflow === workflow.id ? null : workflow.id
              )}
            >
              {/* Workflow Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h4 className="font-semibold">{workflow.name}</h4>
                    <Badge className={getPriorityColor(workflow.priority)}>
                      {workflow.priority}
                    </Badge>
                    {workflow.automationEnabled && (
                      <Badge variant="outline" className="text-xs">
                        <Zap className="w-3 h-3 mr-1" />
                        Automated
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>Step {workflow.currentStep} of {workflow.totalSteps}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSLAColor(workflow.slaStatus)}`}>
                      SLA: {workflow.slaStatus.replace('_', ' ')}
                    </span>
                    <span>ETA: {workflow.estimatedCompletion}</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-gray-900">
                    {workflow.progress}%
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <Progress value={workflow.progress} className="h-2 mb-3" />

              {/* Expanded Steps */}
              {selectedWorkflow === workflow.id && (
                <div className="mt-4 space-y-2 border-t pt-4">
                  {workflow.steps.map((step, index) => {
                    const isAutomating = automatingSteps.has(`${workflow.id}-${step.id}`);
                    
                    return (
                      <div
                        key={step.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-gray-50"
                      >
                        <div className="flex items-center space-x-3">
                          {getStatusIcon(step.status)}
                          <span className={`text-sm ${
                            step.status === 'completed' ? 'text-gray-500 line-through' : ''
                          }`}>
                            {index + 1}. {step.name}
                          </span>
                          {step.duration && (
                            <span className="text-xs text-gray-500">
                              ({step.duration})
                            </span>
                          )}
                        </div>
                        
                        {showAutomation && step.automatable && step.status === 'pending' && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleAutomateStep(workflow.id, step.id);
                            }}
                            disabled={isAutomating}
                          >
                            {isAutomating ? (
                              <>
                                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-gray-900 mr-2" />
                                Automating...
                              </>
                            ) : (
                              <>
                                <Zap className="w-3 h-3 mr-1" />
                                Automate
                              </>
                            )}
                          </Button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
          
          {workflows.length === 0 && (
            <Alert>
              <AlertDescription>
                No active workflows at this time
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>
    </div>
  );
}