import React from 'react';
import DashboardLayout from "@/components/layout/dashboard-layout";
import HRMatrixTest from "@/components/hr/hr-matrix-test";

export default function HRMatrix() {
  return (
    <DashboardLayout
      title="HR Capacity Matrix"
      subtitle="Staff availability vs referral demand analysis"
    >
      <HRMatrixTest />
    </DashboardLayout>
  );
}