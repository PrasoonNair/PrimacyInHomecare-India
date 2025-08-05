import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Building2, Plus, Eye, Edit, MapPin, Users, Navigation, Globe } from "lucide-react";

const createDistrictSchema = z.object({
  name: z.string().min(1, "District name is required"),
  code: z.string().min(2, "District code must be at least 2 characters").max(10, "District code must be at most 10 characters"),
  state: z.string().min(1, "State is required"),
  region: z.string().min(1, "Region is required"),
  primaryPostcode: z.string().min(6, "Primary postcode must be 6 digits").max(6, "Primary postcode must be 6 digits"),
  postcodes: z.string().optional(),
  coverageRadius: z.number().min(5, "Coverage radius must be at least 5 km").max(100, "Coverage radius cannot exceed 100 km").default(25),
  coordinates: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }).optional(),
});

type CreateDistrictForm = z.infer<typeof createDistrictSchema>;

const INDIAN_STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", 
  "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", 
  "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", 
  "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
  "Uttarakhand", "West Bengal", "Delhi", "Puducherry", "Chandigarh", "Jammu and Kashmir", "Ladakh"
];

const INDIAN_REGIONS = [
  "Northern", "Southern", "Eastern", "Western", "Central", "North-Eastern"
];

export default function DistrictManagement() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CreateDistrictForm>({
    resolver: zodResolver(createDistrictSchema),
    defaultValues: {
      name: "",
      code: "",
      state: "",
      region: "",
      primaryPostcode: "",
      postcodes: "",
      coverageRadius: 25,
    },
  });

  // Fetch districts
  const { data: districts = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/districts"],
    retry: false,
  });

  // Create district mutation
  const createDistrictMutation = useMutation({
    mutationFn: async (data: CreateDistrictForm) => {
      // Process postcodes array
      const processedData = {
        ...data,
        postcodes: data.postcodes ? data.postcodes.split(',').map(p => p.trim()).filter(p => p.length === 6) : [],
        coverageRadius: data.coverageRadius || 25,
      };
      return apiRequest("/api/admin/districts", "POST", processedData);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "District created successfully",
      });
      setIsCreateDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/districts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create district",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateDistrictForm) => {
    createDistrictMutation.mutate(data);
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-blue-500" />
            District Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center">
            <Building2 className="w-5 h-5 mr-2 text-blue-500" />
            District Management
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-create-district">
                <Plus className="w-4 h-4 mr-2" />
                Add District
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Create New District</DialogTitle>
                <DialogDescription>
                  Add a new operational district with postcode coverage to expand your service area.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>District Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., Mumbai Central" 
                            {...field} 
                            data-testid="input-district-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>District Code</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., MBC" 
                            {...field} 
                            data-testid="input-district-code"
                            className="uppercase"
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>State</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-state">
                              <SelectValue placeholder="Select state" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {INDIAN_STATES.map((state) => (
                              <SelectItem key={state} value={state}>
                                {state}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="region"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Region</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-region">
                              <SelectValue placeholder="Select region" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {INDIAN_REGIONS.map((region) => (
                              <SelectItem key={region} value={region}>
                                {region}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="primaryPostcode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <MapPin className="w-4 h-4 mr-2" />
                          Primary Postcode
                        </FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="e.g., 400001" 
                            {...field} 
                            data-testid="input-primary-postcode"
                            maxLength={6}
                            onChange={(e) => {
                              const value = e.target.value.replace(/\D/g, '');
                              field.onChange(value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="postcodes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Globe className="w-4 h-4 mr-2" />
                          Coverage Postcodes
                        </FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="e.g., 400001, 400002, 400003 (comma-separated)" 
                            {...field} 
                            data-testid="input-coverage-postcodes"
                            className="min-h-[80px]"
                          />
                        </FormControl>
                        <div className="text-xs text-gray-500">
                          Enter postcodes separated by commas. Each postcode should be 6 digits.
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="coverageRadius"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center">
                          <Navigation className="w-4 h-4 mr-2" />
                          Coverage Radius (km)
                        </FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="25" 
                            {...field}
                            onChange={(e) => field.onChange(Number(e.target.value))}
                            data-testid="input-coverage-radius"
                            min={5}
                            max={100}
                          />
                        </FormControl>
                        <div className="text-xs text-gray-500">
                          Service coverage radius from district center (5-100 km)
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateDialogOpen(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createDistrictMutation.isPending}
                      data-testid="button-submit-district"
                    >
                      {createDistrictMutation.isPending ? "Creating..." : "Create District"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription>
          Manage operational districts and expand service areas
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {districts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Building2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No districts created yet</p>
              <p className="text-sm">Create your first district to get started</p>
            </div>
          ) : (
            districts.map((district: any, index: number) => (
              <div 
                key={district.id || index} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                data-testid={`district-card-${index}`}
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <p className="font-medium text-gray-900">{district.name}</p>
                    <Badge variant="outline" className="text-xs">
                      {district.code}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 mt-1">
                    <p className="text-sm text-gray-500 flex items-center">
                      <MapPin className="w-3 h-3 mr-1" />
                      {district.state}
                    </p>
                    <p className="text-sm text-gray-500">
                      {district.region} Region
                    </p>
                    {district.primaryPostcode && (
                      <p className="text-sm text-blue-600 flex items-center">
                        <Globe className="w-3 h-3 mr-1" />
                        {district.primaryPostcode}
                      </p>
                    )}
                    {district.coverageRadius && (
                      <p className="text-sm text-orange-600 flex items-center">
                        <Navigation className="w-3 h-3 mr-1" />
                        {district.coverageRadius}km radius
                      </p>
                    )}
                  </div>
                  {district.postcodes && district.postcodes.length > 0 && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-400">Coverage Postcodes:</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {district.postcodes.slice(0, 5).map((postcode: string, idx: number) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {postcode}
                          </Badge>
                        ))}
                        {district.postcodes.length > 5 && (
                          <Badge variant="outline" className="text-xs">
                            +{district.postcodes.length - 5} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={district.isActive ? 'default' : 'secondary'}>
                    {district.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                  <Button variant="ghost" size="sm" data-testid={`button-view-district-${index}`}>
                    <Eye className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {districts.length > 0 && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center justify-between text-sm">
              <span className="text-blue-600 font-medium">
                Total Districts: {districts.length}
              </span>
              <span className="text-blue-600">
                Active: {districts.filter((d: any) => d.isActive).length}
              </span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}