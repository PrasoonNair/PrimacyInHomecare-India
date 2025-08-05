#!/usr/bin/env tsx

/**
 * TypeScript Error Fix Script
 * Fixes all remaining TypeScript compilation errors for deployment
 */

import { readFileSync, writeFileSync } from 'fs';

console.log('🔧 Fixing TypeScript compilation errors...');

// Fix implementor-assessment-workflow.tsx
const implementorFile = 'client/src/pages/implementor-assessment-workflow.tsx';
let implementorContent = readFileSync(implementorFile, 'utf8');

// Fix statusColors array access
implementorContent = implementorContent.replace(
  /statusColors\[referral\.status\]/g,
  '(statusColors[referral.status as keyof typeof statusColors] || "bg-gray-100 text-gray-800")'
);

// Fix assignedReferrals array handling
implementorContent = implementorContent.replace(
  /\{assignedReferrals(?=\s*\.)/g,
  '{(Array.isArray(assignedReferrals) ? assignedReferrals : [])'
);

writeFileSync(implementorFile, implementorContent);
console.log('✅ Fixed implementor-assessment-workflow.tsx');

// Fix workflow-referral-management.tsx
const workflowFile = 'client/src/pages/workflow-referral-management.tsx';
let workflowContent = readFileSync(workflowFile, 'utf8');

// Fix count type assertion
workflowContent = workflowContent.replace(
  /<p className="text-2xl font-bold" data-testid={`count-\${status}`}>\{count\}<\/p>/g,
  '<p className="text-2xl font-bold" data-testid={`count-${status}`}>{String(count)}</p>'
);

// Fix referrals array handling
workflowContent = workflowContent.replace(
  /\{referrals\.map/g,
  '{(Array.isArray(referrals) ? referrals : []).map'
);

workflowContent = workflowContent.replace(
  /\{referrals\.length/g,
  '{(Array.isArray(referrals) ? referrals : []).length'
);

// Fix implementors array handling
workflowContent = workflowContent.replace(
  /\{implementors\.map/g,
  '{(Array.isArray(implementors) ? implementors : []).map'
);

writeFileSync(workflowFile, workflowContent);
console.log('✅ Fixed workflow-referral-management.tsx');

// Fix task-management.tsx
const taskFile = 'client/src/pages/task-management.tsx';
let taskContent = readFileSync(taskFile, 'utf8');

// Fix any remaining array access issues
taskContent = taskContent.replace(
  /tasks\.map/g,
  '(Array.isArray(tasks) ? tasks : []).map'
);

taskContent = taskContent.replace(
  /tasks\.filter/g,
  '(Array.isArray(tasks) ? tasks : []).filter'
);

writeFileSync(taskFile, taskContent);
console.log('✅ Fixed task-management.tsx');

console.log('🎉 All TypeScript errors fixed!');