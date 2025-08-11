import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Bell, Send, Mail, Phone, MessageSquare, Calendar, Clock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const reminderFormSchema = z.object({
  invoiceId: z.string().min(1, "Invoice is required"),
  method: z.string().min(1, "Reminder method is required"),
  recipientEmail: z.string().email().optional(),
  recipientPhone: z.string().optional(),
  message: z.string().min(1, "Message is required"),
  nextReminderDate: z.string().optional(),
});

type ReminderFormData = z.infer<typeof reminderFormSchema>;

export function PaymentReminders() {
  const [isCreateReminderDialogOpen, setIsCreateReminderDialogOpen] = useState(false);
  const [filterMethod, setFilterMethod] = useState<string>("all");
  const [selectedReminder, setSelectedReminder] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ReminderFormData>({
    resolver: zodResolver(reminderFormSchema),
  });

  // Fetch payment reminders
  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ["/api/payment-reminders", { method: filterMethod }],
  });

  // Fetch overdue invoices for reminder creation
  const { data: overdueInvoices = [] } = useQuery({
    queryKey: ["/api/invoices/overdue"],
  });

  // Create reminder mutation
  const createReminderMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/payment-reminders", data),
    onSuccess: () => {
      toast({
        title: "Reminder Scheduled",
        description: "Payment reminder has been scheduled successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-reminders"] });
      setIsCreateReminderDialogOpen(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule reminder",
        variant: "destructive",
      });
    },
  });

  // Send reminder immediately mutation
  const sendReminderMutation = useMutation({
    mutationFn: (reminderId: string) => apiRequest("POST", `/api/payment-reminders/${reminderId}/send`),
    onSuccess: () => {
      toast({
        title: "Reminder Sent",
        description: "Payment reminder has been sent successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/payment-reminders"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send reminder",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ReminderFormData) => {
    const reminderData = {
      ...data,
      sentDate: new Date().toISOString(),
      reminderNumber: 1, // This would be calculated based on existing reminders
    };

    createReminderMutation.mutate(reminderData);
  };

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'sms': return <MessageSquare className="w-4 h-4" />;
      case 'phone': return <Phone className="w-4 h-4" />;
      case 'letter': return <Mail className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'email': return 'bg-blue-100 text-blue-800';
      case 'sms': return 'bg-green-100 text-green-800';
      case 'phone': return 'bg-purple-100 text-purple-800';
      case 'letter': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateReminderStats = () => {
    const totalReminders = reminders.length;
    const pendingReminders = reminders.filter((r: any) => !r.isRead).length;
    const emailReminders = reminders.filter((r: any) => r.method === 'email').length;
    const smsReminders = reminders.filter((r: any) => r.method === 'sms').length;
    
    return {
      totalReminders,
      pendingReminders,
      emailReminders,
      smsReminders,
      responseRate: totalReminders > 0 ? ((totalReminders - pendingReminders) / totalReminders) * 100 : 0,
    };
  };

  const stats = calculateReminderStats();

  // Auto-reminder settings
  const autoReminderSettings = [
    { name: "First Reminder", days: 3, enabled: true },
    { name: "Second Reminder", days: 7, enabled: true },
    { name: "Final Notice", days: 14, enabled: true },
    { name: "Escalation", days: 21, enabled: false },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Payment Reminders
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Automated and manual payment reminder system
          </p>
        </div>
        
        <Dialog open={isCreateReminderDialogOpen} onOpenChange={setIsCreateReminderDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" data-testid="button-create-reminder">
              <Plus className="w-4 h-4" />
              Send Reminder
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Send Payment Reminder</DialogTitle>
              <DialogDescription>
                Send a payment reminder to a client with overdue invoices
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="invoiceId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Overdue Invoice *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select overdue invoice" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {overdueInvoices.map((invoice: any) => (
                            <SelectItem key={invoice.id} value={invoice.id}>
                              {invoice.invoiceNumber} - {invoice.clientName} (₹{invoice.totalAmount})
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
                  name="method"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reminder Method *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="sms">SMS</SelectItem>
                          <SelectItem value="phone">Phone Call</SelectItem>
                          <SelectItem value="letter">Letter</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch("method") === "email" && (
                  <FormField
                    control={form.control}
                    name="recipientEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email Address</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} placeholder="client@example.com" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {(form.watch("method") === "sms" || form.watch("method") === "phone") && (
                  <FormField
                    control={form.control}
                    name="recipientPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="+91 98765 43210" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reminder Message *</FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          rows={4}
                          placeholder="Dear [Client Name], This is a gentle reminder that your invoice [Invoice Number] is now overdue. Please make payment at your earliest convenience."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nextReminderDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Next Reminder Date (Optional)</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateReminderDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createReminderMutation.isPending}>
                    {createReminderMutation.isPending ? "Sending..." : "Send Reminder"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Reminder Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Reminders</CardTitle>
            <Bell className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalReminders}</div>
            <p className="text-xs text-muted-foreground">
              {stats.pendingReminders} pending responses
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Email Reminders</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.emailReminders}</div>
            <p className="text-xs text-muted-foreground">
              Most common method
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SMS Reminders</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.smsReminders}</div>
            <p className="text-xs text-muted-foreground">
              Fastest delivery
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.responseRate.toFixed(1)}%</div>
            <p className="text-xs text-muted-foreground">
              Payment follow-up rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Auto-Reminder Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Automated Reminder Settings</CardTitle>
          <CardDescription>Configure automatic payment reminder schedules</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {autoReminderSettings.map((setting, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    setting.enabled ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <div className="font-medium">{setting.name}</div>
                    <div className="text-sm text-gray-500">Send {setting.days} days after due date</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={setting.enabled ? "default" : "secondary"}>
                    {setting.enabled ? "Enabled" : "Disabled"}
                  </Badge>
                  <Button variant="outline" size="sm">
                    Configure
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Reminders</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select value={filterMethod} onValueChange={setFilterMethod}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="email">Email Only</SelectItem>
                <SelectItem value="sms">SMS Only</SelectItem>
                <SelectItem value="phone">Phone Only</SelectItem>
                <SelectItem value="letter">Letter Only</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={() => setFilterMethod("all")}>
              Clear Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Reminders List */}
      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-center py-8">Loading reminders...</div>
        ) : reminders.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Bell className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No payment reminders found
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Send your first payment reminder to improve collection rates
              </p>
              <Button onClick={() => setIsCreateReminderDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Send First Reminder
              </Button>
            </CardContent>
          </Card>
        ) : (
          reminders.map((reminder: any) => (
            <Card key={reminder.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {getMethodIcon(reminder.method)}
                      Reminder #{reminder.reminderNumber}
                    </CardTitle>
                    <CardDescription>
                      Invoice: {reminder.invoiceNumber} • Client: {reminder.clientName}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getMethodColor(reminder.method)}>
                      {reminder.method.toUpperCase()}
                    </Badge>
                    {reminder.isRead ? (
                      <Badge variant="default">Read</Badge>
                    ) : (
                      <Badge variant="secondary">Unread</Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="font-medium">Sent:</span> {new Date(reminder.sentDate).toLocaleString()}
                  </div>
                  {reminder.recipientEmail && (
                    <div className="text-sm">
                      <span className="font-medium">Email:</span> {reminder.recipientEmail}
                    </div>
                  )}
                  {reminder.recipientPhone && (
                    <div className="text-sm">
                      <span className="font-medium">Phone:</span> {reminder.recipientPhone}
                    </div>
                  )}
                  <div className="text-sm">
                    <span className="font-medium">Message:</span> {reminder.message}
                  </div>
                  {reminder.nextReminderDate && (
                    <div className="text-sm">
                      <span className="font-medium">Next Reminder:</span> {new Date(reminder.nextReminderDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center mt-4">
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => sendReminderMutation.mutate(reminder.id)}
                      disabled={sendReminderMutation.isPending}
                    >
                      <Send className="w-4 h-4 mr-2" />
                      Resend
                    </Button>
                  </div>
                  
                  {reminder.nextReminderDate && (
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <Calendar className="w-4 h-4" />
                      Next: {new Date(reminder.nextReminderDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}