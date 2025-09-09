import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, MapPin, Clock, Users, AlertCircle, TrendingUp } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

interface TimeSlot {
  time: string;
  available: boolean;
  efficiency: number;
  reason?: string;
}

export function SmartScheduler() {
  const [selectedDate, setSelectedDate] = useState(new Date());

  // India-specific scheduling considerations
  const indianHolidays = [
    { date: '2024-01-26', name: 'Republic Day' },
    { date: '2024-03-25', name: 'Holi' },
    { date: '2024-08-15', name: 'Independence Day' },
    { date: '2024-10-02', name: 'Gandhi Jayanti' },
    { date: '2024-11-01', name: 'Diwali' }
  ];

  // Optimal time slots based on Indian traffic and meal patterns
  const getOptimalSlots = (): TimeSlot[] => {
    return [
      { time: '07:00-08:00', available: true, efficiency: 95, reason: 'Before office hours' },
      { time: '08:00-09:00', available: true, efficiency: 70, reason: 'Morning rush hour' },
      { time: '09:00-10:00', available: true, efficiency: 90, reason: 'Good availability' },
      { time: '10:00-11:00', available: true, efficiency: 95, reason: 'Optimal time' },
      { time: '11:00-12:00', available: true, efficiency: 90, reason: 'Pre-lunch hour' },
      { time: '12:00-13:00', available: false, efficiency: 40, reason: 'Lunch break' },
      { time: '13:00-14:00', available: false, efficiency: 50, reason: 'Lunch/rest time' },
      { time: '14:00-15:00', available: true, efficiency: 85, reason: 'Post-lunch' },
      { time: '15:00-16:00', available: true, efficiency: 90, reason: 'Good availability' },
      { time: '16:00-17:00', available: true, efficiency: 85, reason: 'Tea time flexibility' },
      { time: '17:00-18:00', available: true, efficiency: 75, reason: 'Evening activities' },
      { time: '18:00-19:00', available: true, efficiency: 60, reason: 'Evening rush' },
      { time: '19:00-20:00', available: true, efficiency: 80, reason: 'Post-dinner visits' }
    ];
  };

  const routeOptimization = {
    totalDistance: '42 km',
    estimatedTime: '3h 20m',
    fuelCost: '₹280',
    visits: 8,
    optimizedRoute: [
      { location: 'Andheri West', distance: '0 km', clients: 2 },
      { location: 'Versova', distance: '3.5 km', clients: 1 },
      { location: 'Lokhandwala', distance: '2.1 km', clients: 2 },
      { location: 'Jogeshwari', distance: '4.8 km', clients: 1 },
      { location: 'Goregaon', distance: '6.2 km', clients: 2 }
    ]
  };

  const staffAvailability = [
    { name: 'Sunita Yadav', available: true, skills: ['Elderly Care', 'Physiotherapy'], rating: 4.8 },
    { name: 'Ramesh Kumar', available: true, skills: ['Post-Surgery', 'Medication'], rating: 4.6 },
    { name: 'Priya Sharma', available: false, skills: ['Dementia Care'], rating: 4.9, reason: 'On leave - Festival' },
    { name: 'Amit Patel', available: true, skills: ['General Care'], rating: 4.5 }
  ];

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Smart Scheduler
            </span>
            <Badge variant="outline" className="bg-green-50">
              AI Optimized
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Time Slot Optimization */}
          <div>
            <h3 className="text-sm font-medium mb-3">Optimal Visit Times for {selectedDate.toLocaleDateString('en-IN')}</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {getOptimalSlots().slice(0, 8).map((slot, index) => (
                <div
                  key={index}
                  className={`p-2 rounded-lg border ${
                    slot.available ? 'hover:bg-gray-50 cursor-pointer' : 'bg-gray-100 opacity-60'
                  }`}
                  data-testid={`time-slot-${index}`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium">{slot.time}</span>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        slot.efficiency > 85 ? 'bg-green-50 text-green-700' : 
                        slot.efficiency > 70 ? 'bg-yellow-50 text-yellow-700' : 
                        'bg-red-50 text-red-700'
                      }`}
                    >
                      {slot.efficiency}%
                    </Badge>
                  </div>
                  <Progress value={slot.efficiency} className="h-1 mb-1" />
                  <p className="text-xs text-gray-500">{slot.reason}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Route Optimization */}
          <div className="border-t pt-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4" />
                Route Optimization
              </h3>
              <Badge className="bg-blue-500">
                <TrendingUp className="h-3 w-3 mr-1" />
                30% more efficient
              </Badge>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
              <div className="text-center p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-500">Total Distance</p>
                <p className="font-semibold">{routeOptimization.totalDistance}</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-500">Time Required</p>
                <p className="font-semibold">{routeOptimization.estimatedTime}</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-500">Fuel Cost</p>
                <p className="font-semibold">{routeOptimization.fuelCost}</p>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded">
                <p className="text-xs text-gray-500">Total Visits</p>
                <p className="font-semibold">{routeOptimization.visits}</p>
              </div>
            </div>
            <div className="space-y-2">
              {routeOptimization.optimizedRoute.map((stop, index) => (
                <div key={index} className="flex items-center justify-between p-2 border rounded">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                      {index + 1}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{stop.location}</p>
                      <p className="text-xs text-gray-500">{stop.distance} from previous</p>
                    </div>
                  </div>
                  <Badge variant="outline">{stop.clients} clients</Badge>
                </div>
              ))}
            </div>
          </div>

          {/* Staff Auto-Assignment */}
          <div className="border-t pt-4">
            <h3 className="text-sm font-medium mb-3 flex items-center gap-2">
              <Users className="h-4 w-4" />
              AI Staff Matching
            </h3>
            <div className="space-y-2">
              {staffAvailability.map((staff, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${staff.available ? 'bg-green-500' : 'bg-red-500'}`} />
                    <div>
                      <p className="text-sm font-medium">{staff.name}</p>
                      <div className="flex gap-2 mt-1">
                        {staff.skills.map((skill, idx) => (
                          <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-medium">{staff.rating}</span>
                        <span className="text-yellow-500">★</span>
                      </div>
                      {!staff.available && (
                        <p className="text-xs text-red-500">{staff.reason}</p>
                      )}
                    </div>
                    {staff.available && (
                      <Button size="sm" variant="outline" data-testid={`button-assign-${index}`}>
                        Assign
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Holiday Alert */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-start gap-2">
              <AlertCircle className="h-4 w-4 text-yellow-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-yellow-800">Upcoming Holiday</p>
                <p className="text-xs text-yellow-700 mt-1">
                  Diwali on Nov 1 - 40% staff on leave. Auto-rescheduling 12 visits.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}