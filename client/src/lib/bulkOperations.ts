import { apiRequest } from './queryClient';

export interface BulkOperation<T> {
  items: T[];
  operation: 'create' | 'update' | 'delete' | 'assign' | 'approve';
  progressCallback?: (progress: number, total: number) => void;
}

class BulkOperationsManager {
  private maxBatchSize = 100;
  private concurrentRequests = 5;
  
  async processBulk<T>(config: BulkOperation<T>, endpoint: string) {
    const { items, operation, progressCallback } = config;
    const chunks = this.chunkArray(items, this.maxBatchSize);
    let processed = 0;
    const results = [];
    
    // Process chunks in parallel batches
    for (let i = 0; i < chunks.length; i += this.concurrentRequests) {
      const batch = chunks.slice(i, i + this.concurrentRequests);
      const batchPromises = batch.map(chunk => 
        this.processSingleBatch(chunk, operation, endpoint)
      );
      
      const batchResults = await Promise.allSettled(batchPromises);
      results.push(...batchResults);
      
      processed += batch.reduce((sum, chunk) => sum + chunk.length, 0);
      progressCallback?.(processed, items.length);
    }
    
    return {
      success: results.filter(r => r.status === 'fulfilled').length,
      failed: results.filter(r => r.status === 'rejected').length,
      total: items.length,
      results
    };
  }
  
  private async processSingleBatch<T>(
    items: T[], 
    operation: string, 
    endpoint: string
  ) {
    const method = this.getHttpMethod(operation);
    const response = await apiRequest(method, endpoint, { 
      items, 
      operation,
      bulk: true 
    });
    return response.json();
  }
  
  private chunkArray<T>(array: T[], size: number): T[][] {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  }
  
  private getHttpMethod(operation: string): 'POST' | 'PUT' | 'DELETE' | 'PATCH' {
    switch (operation) {
      case 'create': return 'POST';
      case 'update': return 'PUT';
      case 'delete': return 'DELETE';
      default: return 'PATCH';
    }
  }
}

// Singleton instance
export const bulkOperations = new BulkOperationsManager();

// Specific bulk operation helpers
export const bulkStaffAssignment = async (
  assignments: Array<{staffId: string; clientId: string; visitDate: string}>,
  onProgress?: (progress: number, total: number) => void
) => {
  return bulkOperations.processBulk({
    items: assignments,
    operation: 'assign',
    progressCallback: onProgress
  }, '/api/bulk/staff-assignments');
};

export const bulkDocumentApproval = async (
  documentIds: string[],
  onProgress?: (progress: number, total: number) => void
) => {
  return bulkOperations.processBulk({
    items: documentIds.map(id => ({ documentId: id, approved: true })),
    operation: 'approve',
    progressCallback: onProgress
  }, '/api/bulk/document-approvals');
};

export const bulkScheduleUpdate = async (
  updates: Array<{visitId: string; newDate: string; newTime: string}>,
  onProgress?: (progress: number, total: number) => void
) => {
  return bulkOperations.processBulk({
    items: updates,
    operation: 'update',
    progressCallback: onProgress
  }, '/api/bulk/schedule-updates');
};

export const bulkClientImport = async (
  clients: Array<any>,
  onProgress?: (progress: number, total: number) => void
) => {
  return bulkOperations.processBulk({
    items: clients,
    operation: 'create',
    progressCallback: onProgress
  }, '/api/bulk/client-import');
};

export const bulkNotificationSend = async (
  notifications: Array<{recipientId: string; message: string; type: string}>,
  onProgress?: (progress: number, total: number) => void
) => {
  return bulkOperations.processBulk({
    items: notifications,
    operation: 'create',
    progressCallback: onProgress
  }, '/api/bulk/notifications');
};

// Hook for React components
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export const useBulkOperations = () => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const { toast } = useToast();
  
  const executeBulkOperation = async <T,>(
    config: BulkOperation<T>,
    endpoint: string,
    successMessage?: string
  ) => {
    setIsProcessing(true);
    setProgress({ current: 0, total: config.items.length });
    
    try {
      const result = await bulkOperations.processBulk(
        {
          ...config,
          progressCallback: (current, total) => {
            setProgress({ current, total });
          }
        },
        endpoint
      );
      
      toast({
        title: "Bulk Operation Complete",
        description: successMessage || `Processed ${result.success} of ${result.total} items successfully`,
        variant: result.failed > 0 ? "destructive" : "default"
      });
      
      return result;
    } catch (error) {
      toast({
        title: "Bulk Operation Failed",
        description: error instanceof Error ? error.message : "An error occurred",
        variant: "destructive"
      });
      throw error;
    } finally {
      setIsProcessing(false);
      setProgress({ current: 0, total: 0 });
    }
  };
  
  return {
    isProcessing,
    progress,
    executeBulkOperation,
    // Pre-configured operations
    bulkAssignStaff: (assignments: any[]) => 
      executeBulkOperation(
        { items: assignments, operation: 'assign' },
        '/api/bulk/staff-assignments',
        'Staff assignments completed'
      ),
    bulkApproveDocuments: (documentIds: string[]) =>
      executeBulkOperation(
        { items: documentIds.map(id => ({ id, approved: true })), operation: 'approve' },
        '/api/bulk/document-approvals',
        'Documents approved'
      ),
    bulkUpdateSchedule: (updates: any[]) =>
      executeBulkOperation(
        { items: updates, operation: 'update' },
        '/api/bulk/schedule-updates',
        'Schedule updated'
      ),
  };
};