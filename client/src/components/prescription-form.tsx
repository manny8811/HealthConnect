import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Plus, X, Pill, Calendar, FileText, Send } from "lucide-react";

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  instructions: string;
}

interface PrescriptionFormProps {
  appointmentId: string;
  onComplete: () => void;
}

export default function PrescriptionForm({ appointmentId, onComplete }: PrescriptionFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [medications, setMedications] = useState<Medication[]>([]);
  const [currentMedication, setCurrentMedication] = useState<Medication>({
    name: "",
    dosage: "",
    frequency: "",
    instructions: "",
  });
  const [notes, setNotes] = useState("");
  const [followUpType, setFollowUpType] = useState("none");

  const createPrescriptionMutation = useMutation({
    mutationFn: async (prescriptionData: any) => {
      const response = await apiRequest("POST", "/api/prescriptions/create", prescriptionData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Prescription Created",
        description: "Prescription has been sent to the patient successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments/doctor"] });
      onComplete();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create prescription. Please try again.",
        variant: "destructive",
      });
    },
  });

  const addMedication = () => {
    if (!currentMedication.name || !currentMedication.dosage || !currentMedication.frequency) {
      toast({
        title: "Incomplete Medication",
        description: "Please fill in medication name, dosage, and frequency.",
        variant: "destructive",
      });
      return;
    }

    setMedications([...medications, { ...currentMedication }]);
    setCurrentMedication({
      name: "",
      dosage: "",
      frequency: "",
      instructions: "",
    });
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  const handleMedicationChange = (field: keyof Medication, value: string) => {
    setCurrentMedication(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = () => {
    if (medications.length === 0) {
      toast({
        title: "No Medications",
        description: "Please add at least one medication or add notes for the consultation.",
        variant: "destructive",
      });
      return;
    }

    const prescriptionData = {
      appointmentId,
      medications,
      notes,
      followUpType: followUpType === "none" ? null : followUpType,
      followUpDate: followUpType !== "none" ? calculateFollowUpDate(followUpType) : null,
    };

    createPrescriptionMutation.mutate(prescriptionData);
  };

  const calculateFollowUpDate = (type: string) => {
    const now = new Date();
    switch (type) {
      case "1-week":
        now.setDate(now.getDate() + 7);
        break;
      case "2-weeks":
        now.setDate(now.getDate() + 14);
        break;
      case "1-month":
        now.setMonth(now.getMonth() + 1);
        break;
      default:
        return null;
    }
    return now.toISOString().split('T')[0];
  };

  const frequencyOptions = [
    "Once daily",
    "Twice daily",
    "Three times daily",
    "Four times daily",
    "Every 4 hours",
    "Every 6 hours",
    "Every 8 hours",
    "Every 12 hours",
    "As needed",
    "Before meals",
    "After meals",
    "At bedtime",
  ];

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Pill className="h-5 w-5" />
          <span>Prescription & Notes</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Add Medication */}
        <div className="space-y-4">
          <h4 className="font-semibold text-slate-800 flex items-center space-x-2">
            <Plus className="h-4 w-4" />
            <span>Add Medication</span>
          </h4>
          
          <div className="space-y-3">
            <div>
              <Label htmlFor="medication-name" className="text-sm font-medium">Medication Name</Label>
              <Input
                id="medication-name"
                data-testid="input-medication-name"
                placeholder="e.g., Amoxicillin"
                value={currentMedication.name}
                onChange={(e) => handleMedicationChange("name", e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="dosage" className="text-sm font-medium">Dosage</Label>
                <Input
                  id="dosage"
                  data-testid="input-dosage"
                  placeholder="e.g., 500mg"
                  value={currentMedication.dosage}
                  onChange={(e) => handleMedicationChange("dosage", e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="frequency" className="text-sm font-medium">Frequency</Label>
                <Select 
                  value={currentMedication.frequency} 
                  onValueChange={(value) => handleMedicationChange("frequency", value)}
                >
                  <SelectTrigger data-testid="select-frequency">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map((option) => (
                      <SelectItem key={option} value={option}>
                        {option}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label htmlFor="instructions" className="text-sm font-medium">Instructions</Label>
              <Textarea
                id="instructions"
                data-testid="textarea-instructions"
                rows={2}
                placeholder="Special instructions for patient..."
                value={currentMedication.instructions}
                onChange={(e) => handleMedicationChange("instructions", e.target.value)}
              />
            </div>

            <Button
              onClick={addMedication}
              data-testid="button-add-medication"
              className="w-full bg-healthcare-green text-white hover:bg-green-700"
              size="sm"
            >
              <Plus className="mr-2 h-4 w-4" />
              Add Medication
            </Button>
          </div>
        </div>

        {/* Medication List */}
        {medications.length > 0 && (
          <div className="space-y-3">
            <h4 className="font-semibold text-slate-800">Prescribed Medications</h4>
            <div className="space-y-2">
              {medications.map((medication, index) => (
                <div
                  key={index}
                  data-testid={`medication-item-${index}`}
                  className="flex items-start justify-between p-3 bg-slate-50 rounded-lg"
                >
                  <div className="flex-1">
                    <div className="font-medium text-slate-800">
                      {medication.name} - {medication.dosage}
                    </div>
                    <div className="text-sm text-slate-600">{medication.frequency}</div>
                    {medication.instructions && (
                      <div className="text-xs text-slate-500 mt-1">
                        {medication.instructions}
                      </div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    data-testid={`button-remove-${index}`}
                    onClick={() => removeMedication(index)}
                    className="text-emergency-red hover:text-red-700"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Consultation Notes */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <FileText className="h-4 w-4" />
            <h4 className="font-semibold text-slate-800">Consultation Notes</h4>
          </div>
          <Textarea
            data-testid="textarea-consultation-notes"
            rows={4}
            placeholder="Enter detailed consultation notes, diagnosis, recommendations..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {/* Follow-up */}
        <div className="space-y-3">
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <h4 className="font-semibold text-slate-800">Follow-up</h4>
          </div>
          <Select value={followUpType} onValueChange={setFollowUpType}>
            <SelectTrigger data-testid="select-followup">
              <SelectValue placeholder="Select follow-up schedule" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No follow-up needed</SelectItem>
              <SelectItem value="1-week">1 week follow-up</SelectItem>
              <SelectItem value="2-weeks">2 weeks follow-up</SelectItem>
              <SelectItem value="1-month">1 month follow-up</SelectItem>
              <SelectItem value="as-needed">As needed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Quick Actions */}
        <div className="space-y-3 pt-4 border-t border-slate-200">
          <h5 className="font-medium text-slate-800">Quick Actions</h5>
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              data-testid="button-view-records"
              className="w-full justify-start"
            >
              <FileText className="mr-2 h-4 w-4" />
              View Previous Records
            </Button>
            <Button
              variant="outline"
              size="sm"
              data-testid="button-schedule-followup"
              className="w-full justify-start"
            >
              <Calendar className="mr-2 h-4 w-4" />
              Schedule Follow-up
            </Button>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="space-y-3">
          <Button
            onClick={handleSubmit}
            data-testid="button-complete-prescription"
            className="w-full bg-medical-blue text-white hover:bg-blue-700"
            disabled={createPrescriptionMutation.isPending}
          >
            <Send className="mr-2 h-4 w-4" />
            {createPrescriptionMutation.isPending
              ? "Sending Prescription..."
              : "Complete & Send Prescription"
            }
          </Button>
          
          <Button
            variant="outline"
            data-testid="button-end-consultation"
            className="w-full"
            onClick={onComplete}
          >
            End Consultation
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
