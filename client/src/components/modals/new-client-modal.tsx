import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { insertClientSchema } from "@shared/schema";
import { apiRequest } from "@/lib/api";
import { X } from "lucide-react";
import type { z } from "zod";

type ClientFormData = z.infer<typeof insertClientSchema>;

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NewClientModal({ isOpen, onClose }: NewClientModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ClientFormData>({
    resolver: zodResolver(insertClientSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
      postcode: "",
      emergencyContact: "",
      emergencyPhone: "",
      medicalHistory: "",
      identifiers: {},
      preferences: {}
    }
  });

  const createClientMutation = useMutation({
    mutationFn: async (data: ClientFormData) => {
      const response = await apiRequest("POST", "/api/clients", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Client created successfully",
        description: `${data.fullName} has been added to the system.`
      });
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      onClose();
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error creating client",
        description: error.message || "Failed to create client. Please try again.",
        variant: "destructive"
      });
    }
  });

  const onSubmit = async (data: ClientFormData) => {
    setIsSubmitting(true);
    try {
      await createClientMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      form.reset();
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-new-client">
        <DialogHeader className="sticky top-0 bg-card border-b border-border pb-4 mb-4">
          <div className="flex items-center justify-between">
            <DialogTitle data-testid="text-modal-title">New Client Registration</DialogTitle>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClose}
              disabled={isSubmitting}
              data-testid="button-close-modal"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Personal Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName">Full Name *</Label>
              <Input
                id="fullName"
                {...form.register("fullName")}
                placeholder="Enter full name"
                disabled={isSubmitting}
                data-testid="input-full-name"
              />
              {form.formState.errors.fullName && (
                <p className="text-sm text-destructive">{form.formState.errors.fullName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="dateOfBirth">Date of Birth</Label>
              <Input
                id="dateOfBirth"
                type="date"
                {...form.register("dateOfBirth", {
                  setValueAs: (value) => value ? new Date(value) : undefined
                })}
                disabled={isSubmitting}
                data-testid="input-date-of-birth"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                {...form.register("phone")}
                placeholder="+91 XXXXX XXXXX"
                disabled={isSubmitting}
                data-testid="input-phone"
              />
              {form.formState.errors.phone && (
                <p className="text-sm text-destructive">{form.formState.errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                {...form.register("email")}
                placeholder="email@example.com"
                disabled={isSubmitting}
                data-testid="input-email"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyContact">Emergency Contact</Label>
              <Input
                id="emergencyContact"
                {...form.register("emergencyContact")}
                placeholder="Emergency contact name"
                disabled={isSubmitting}
                data-testid="input-emergency-contact"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergencyPhone">Emergency Phone</Label>
              <Input
                id="emergencyPhone"
                type="tel"
                {...form.register("emergencyPhone")}
                placeholder="+91 XXXXX XXXXX"
                disabled={isSubmitting}
                data-testid="input-emergency-phone"
              />
            </div>
          </div>

          {/* Address Information */}
          <div className="space-y-2">
            <Label htmlFor="address">Address *</Label>
            <Textarea
              id="address"
              {...form.register("address")}
              placeholder="Complete address with pincode"
              rows={3}
              disabled={isSubmitting}
              data-testid="textarea-address"
            />
            {form.formState.errors.address && (
              <p className="text-sm text-destructive">{form.formState.errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="postcode">Postcode *</Label>
              <Input
                id="postcode"
                {...form.register("postcode")}
                placeholder="Enter postcode"
                disabled={isSubmitting}
                data-testid="input-postcode"
              />
              {form.formState.errors.postcode && (
                <p className="text-sm text-destructive">{form.formState.errors.postcode.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="careType">Care Type Required</Label>
              <Select disabled={isSubmitting}>
                <SelectTrigger data-testid="select-care-type">
                  <SelectValue placeholder="Select care type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal">Personal Care</SelectItem>
                  <SelectItem value="medical">Medical Care</SelectItem>
                  <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                  <SelectItem value="companionship">Companionship</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Medical History */}
          <div className="space-y-2">
            <Label htmlFor="medicalHistory">Medical History & Notes</Label>
            <Textarea
              id="medicalHistory"
              {...form.register("medicalHistory")}
              placeholder="Brief medical history, current conditions, medications, allergies, etc."
              rows={4}
              disabled={isSubmitting}
              data-testid="textarea-medical-history"
            />
          </div>

          {/* Consent and Agreement Section */}
          <div className="border border-border rounded-md p-4 bg-muted/30">
            <h4 className="font-medium text-foreground mb-3">Consent & Agreements</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Checkbox 
                  id="dpdp-consent"
                  disabled={isSubmitting}
                  data-testid="checkbox-dpdp-consent"
                />
                <Label htmlFor="dpdp-consent" className="text-sm text-foreground">
                  I consent to data processing as per DPDP 2023 guidelines
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox 
                  id="terms-agreement"
                  disabled={isSubmitting}
                  data-testid="checkbox-terms-agreement"
                />
                <Label htmlFor="terms-agreement" className="text-sm text-foreground">
                  I agree to the terms of service and care agreement
                </Label>
              </div>
              <div className="flex items-center space-x-3">
                <Checkbox 
                  id="communication-consent"
                  disabled={isSubmitting}
                  data-testid="checkbox-communication-consent"
                />
                <Label htmlFor="communication-consent" className="text-sm text-foreground">
                  I consent to communication via SMS, WhatsApp, and email
                </Label>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="sticky bottom-0 bg-card border-t border-border pt-4 mt-6">
            <div className="flex justify-end space-x-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
                data-testid="button-cancel"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                data-testid="button-create-client"
              >
                {isSubmitting ? "Creating..." : "Create Client"}
              </Button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
