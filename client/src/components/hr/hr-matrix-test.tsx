import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

// Mock data for testing - this shows what the matrix should look like
const mockData = {
  districts: [
    {
      district: 'Mumbai',
      name: 'Mumbai',
      totalStaff: 12,
      activeStaff: 10,
      totalAvailableHours: 140,
      totalBookedHours: 180,
      utilizationRate: 128.57
    },
    {
      district: 'Delhi',
      name: 'Delhi',  
      totalStaff: 8,
      activeStaff: 7,
      totalAvailableHours: 98,
      totalBookedHours: 83,
      utilizationRate: 84.69
    },
    {
      district: 'Bangalore',
      name: 'Bangalore',
      totalStaff: 6,
      activeStaff: 5,
      totalAvailableHours: 70,
      totalBookedHours: 65,
      utilizationRate: 92.86
    }
  ],
  totalAvailable: 308,
  totalRequired: 328,
  overallUtilization: 106.49
};

export default function HRMatrixTest() {
  return (
    <div className="p-6 space-y-6" data-testid="hr-matrix-test">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">HR Quick View Matrix Test</h2>
        <p className="text-gray-600 dark:text-gray-400">Staff Availability vs Referral Demand Hours</p>
      </div>

      {/* Critical Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-600 dark:text-blue-400">Available Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">{mockData.totalAvailable}h</div>
            <p className="text-xs text-blue-600 dark:text-blue-400">Across all districts</p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 dark:border-orange-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-orange-600 dark:text-orange-400">Required Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900 dark:text-orange-100">{mockData.totalRequired}h</div>
            <p className="text-xs text-orange-600 dark:text-orange-400">Current demand</p>
          </CardContent>
        </Card>

        <Card className="border-red-200 dark:border-red-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-red-600 dark:text-red-400">Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900 dark:text-red-100">{mockData.overallUtilization}%</div>
            <p className="text-xs text-red-600 dark:text-red-400">Over capacity</p>
          </CardContent>
        </Card>
      </div>

      {/* District Matrix */}
      <Card>
        <CardHeader>
          <CardTitle>District Capacity Matrix</CardTitle>
          <CardDescription>Real-time staff hours vs referral demand by district</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3 font-semibold">District</th>
                  <th className="text-right p-3 font-semibold">Available Hours</th>
                  <th className="text-right p-3 font-semibold">Required Hours</th>
                  <th className="text-right p-3 font-semibold">Gap</th>
                  <th className="text-right p-3 font-semibold">Utilization</th>
                  <th className="text-center p-3 font-semibold">Status</th>
                  <th className="text-center p-3 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {mockData.districts.map((district) => {
                  const gap = district.totalBookedHours - district.totalAvailableHours;
                  const isOverCapacity = district.utilizationRate > 100;
                  
                  return (
                    <tr key={district.district} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-3 font-medium">{district.name}</td>
                      <td className="p-3 text-right">{district.totalAvailableHours}h</td>
                      <td className="p-3 text-right">{district.totalBookedHours}h</td>
                      <td className={`p-3 text-right font-semibold ${gap > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {gap > 0 ? `+${gap}h` : `${gap}h`}
                      </td>
                      <td className={`p-3 text-right font-semibold ${isOverCapacity ? 'text-red-600' : 'text-green-600'}`}>
                        {district.utilizationRate.toFixed(1)}%
                      </td>
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isOverCapacity ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' : 
                          'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        }`}>
                          {isOverCapacity ? 'Over Capacity' : 'Normal'}
                        </span>
                      </td>
                      <td className="p-3 text-center">
                        {isOverCapacity && (
                          <button 
                            className="bg-blue-500 hover:bg-blue-600 text-white text-xs px-3 py-1 rounded"
                            data-testid={`start-hiring-${district.district}`}
                          >
                            Start Hiring ({Math.ceil(gap / 35)} needed)
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Action Items */}
      <Card className="border-yellow-200 dark:border-yellow-800">
        <CardHeader>
          <CardTitle className="text-yellow-800 dark:text-yellow-200">Immediate Actions Required</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-950 rounded">
              <div>
                <span className="font-semibold text-red-800 dark:text-red-200">Mumbai Critical:</span>
                <span className="text-red-700 dark:text-red-300 ml-2">40h gap requires 2 new hires</span>
              </div>
              <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded text-sm">
                Urgent Hiring
              </button>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 dark:bg-orange-950 rounded">
              <div>
                <span className="font-semibold text-orange-800 dark:text-orange-200">Delhi Monitor:</span>
                <span className="text-orange-700 dark:text-orange-300 ml-2">15% under capacity but approaching limit</span>
              </div>
              <button className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded text-sm">
                Plan Hiring
              </button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}