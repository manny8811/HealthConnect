import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import Navigation from "@/components/navigation";
import { User, Baby, Users } from "lucide-react";
import { useLocation } from "wouter";

export default function PatientRegistration() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const [patientType, setPatientType] = useState("self");
  const [formData, setFormData] = useState({
    fullName: "",
    dateOfBirth: "",
    gender: "",
    phone: "",
    email: "",
    emergencyContact: "",
    height: "",
    weight: "",
    bloodType: "",
    insurance: "",
    medicalHistory: "",
    currentMedications: "",
    allergies: "",
    currentCondition: "",
  });

  const [consent, setConsent] = useState({
    healthInfo: false,
    emergencyCare: false,
    termsOfService: false,
  });

  useEffect(() => {
    if (!isLoading && !user) {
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
  }, [user, isLoading, toast]);

  const registrationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/patients/register", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Patient profile created successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/patients/profile"] });
      setLocation("/");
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
        description: "Failed to create patient profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleConsentChange = (field: string, checked: boolean) => {
    setConsent(prev => ({ ...prev, [field]: checked }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!consent.healthInfo || !consent.emergencyCare || !consent.termsOfService) {
      toast({
        title: "Consent Required",
        description: "Please agree to all consent items before proceeding.",
        variant: "destructive",
      });
      return;
    }

    if (!formData.fullName || !formData.dateOfBirth || !formData.gender || !formData.phone || !formData.currentCondition) {
      toast({
        title: "Required Fields",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    registrationMutation.mutate({
      ...formData,
      patientType,
      email: formData.email || (user as any)?.email,
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Patient Registration</h1>
          <p className="text-xl text-slate-600">Please provide your medical information for the best consultation experience</p>
        </div>

        <Card className="shadow-lg">
          <CardContent className="p-8">
            {/* Patient Type Selection */}
            <div className="mb-8">
              <Label className="text-sm font-semibold text-slate-700 mb-4 block">I am registering for:</Label>
              <RadioGroup 
                value={patientType} 
                onValueChange={setPatientType}
                className="grid md:grid-cols-3 gap-4"
              >
                <Label className="flex items-center p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-medical-blue transition-colors has-[:checked]:border-medical-blue has-[:checked]:bg-blue-50">
                  <RadioGroupItem value="self" className="mr-3" />
                  <User className="mr-3 h-5 w-5" />
                  <div>
                    <div className="font-medium text-slate-800">Myself</div>
                    <div className="text-sm text-slate-600">Personal consultation</div>
                  </div>
                </Label>
                <Label className="flex items-center p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-medical-blue transition-colors has-[:checked]:border-medical-blue has-[:checked]:bg-blue-50">
                  <RadioGroupItem value="child" className="mr-3" />
                  <Baby className="mr-3 h-5 w-5" />
                  <div>
                    <div className="font-medium text-slate-800">My Child</div>
                    <div className="text-sm text-slate-600">Pediatric care</div>
                  </div>
                </Label>
                <Label className="flex items-center p-4 border-2 border-slate-200 rounded-lg cursor-pointer hover:border-medical-blue transition-colors has-[:checked]:border-medical-blue has-[:checked]:bg-blue-50">
                  <RadioGroupItem value="elderly" className="mr-3" />
                  <Users className="mr-3 h-5 w-5" />
                  <div>
                    <div className="font-medium text-slate-800">Elderly Family</div>
                    <div className="text-sm text-slate-600">Senior care</div>
                  </div>
                </Label>
              </RadioGroup>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Personal Information */}
              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div>
                  <Label htmlFor="fullName" className="block text-sm font-semibold text-slate-700 mb-2">Full Name *</Label>
                  <Input
                    id="fullName"
                    data-testid="input-fullname"
                    type="text"
                    placeholder="Enter full name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange("fullName", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="dateOfBirth" className="block text-sm font-semibold text-slate-700 mb-2">Date of Birth *</Label>
                  <Input
                    id="dateOfBirth"
                    data-testid="input-dob"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleInputChange("dateOfBirth", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="gender" className="block text-sm font-semibold text-slate-700 mb-2">Gender *</Label>
                  <Select value={formData.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                    <SelectTrigger data-testid="select-gender">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="phone" className="block text-sm font-semibold text-slate-700 mb-2">Phone Number *</Label>
                  <Input
                    id="phone"
                    data-testid="input-phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="email" className="block text-sm font-semibold text-slate-700 mb-2">Email Address</Label>
                  <Input
                    id="email"
                    data-testid="input-email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email || (user as any)?.email || ""}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="emergencyContact" className="block text-sm font-semibold text-slate-700 mb-2">Emergency Contact</Label>
                  <Input
                    id="emergencyContact"
                    data-testid="input-emergency"
                    type="tel"
                    placeholder="Emergency contact number"
                    value={formData.emergencyContact}
                    onChange={(e) => handleInputChange("emergencyContact", e.target.value)}
                  />
                </div>
              </div>

              {/* Physical Information */}
              <div className="grid md:grid-cols-4 gap-6 mb-8">
                <div>
                  <Label htmlFor="height" className="block text-sm font-semibold text-slate-700 mb-2">Height</Label>
                  <Input
                    id="height"
                    data-testid="input-height"
                    type="text"
                    placeholder="5'8&quot;"
                    value={formData.height}
                    onChange={(e) => handleInputChange("height", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="weight" className="block text-sm font-semibold text-slate-700 mb-2">Weight</Label>
                  <Input
                    id="weight"
                    data-testid="input-weight"
                    type="text"
                    placeholder="150 lbs"
                    value={formData.weight}
                    onChange={(e) => handleInputChange("weight", e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="bloodType" className="block text-sm font-semibold text-slate-700 mb-2">Blood Type</Label>
                  <Select value={formData.bloodType} onValueChange={(value) => handleInputChange("bloodType", value)}>
                    <SelectTrigger data-testid="select-bloodtype">
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                      <SelectItem value="Unknown">Unknown</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="insurance" className="block text-sm font-semibold text-slate-700 mb-2">Insurance</Label>
                  <Input
                    id="insurance"
                    data-testid="input-insurance"
                    type="text"
                    placeholder="Insurance provider"
                    value={formData.insurance}
                    onChange={(e) => handleInputChange("insurance", e.target.value)}
                  />
                </div>
              </div>

              {/* Medical History */}
              <div className="mb-8">
                <Label htmlFor="medicalHistory" className="block text-sm font-semibold text-slate-700 mb-2">Medical History</Label>
                <Textarea
                  id="medicalHistory"
                  data-testid="textarea-history"
                  rows={4}
                  placeholder="Please describe any chronic conditions, past surgeries, hospitalizations, or ongoing medical treatments..."
                  value={formData.medicalHistory}
                  onChange={(e) => handleInputChange("medicalHistory", e.target.value)}
                />
              </div>

              {/* Current Medications */}
              <div className="mb-8">
                <Label htmlFor="currentMedications" className="block text-sm font-semibold text-slate-700 mb-2">Current Medications</Label>
                <Textarea
                  id="currentMedications"
                  data-testid="textarea-medications"
                  rows={3}
                  placeholder="List all medications you are currently taking, including dosages and frequency..."
                  value={formData.currentMedications}
                  onChange={(e) => handleInputChange("currentMedications", e.target.value)}
                />
              </div>

              {/* Allergies */}
              <div className="mb-8">
                <Label htmlFor="allergies" className="block text-sm font-semibold text-slate-700 mb-2">Allergies</Label>
                <Textarea
                  id="allergies"
                  data-testid="textarea-allergies"
                  rows={2}
                  placeholder="Please list any known allergies to medications, foods, or other substances..."
                  value={formData.allergies}
                  onChange={(e) => handleInputChange("allergies", e.target.value)}
                />
              </div>

              {/* Current Condition */}
              <div className="mb-8">
                <Label htmlFor="currentCondition" className="block text-sm font-semibold text-slate-700 mb-2">Current Condition / Reason for Consultation *</Label>
                <Textarea
                  id="currentCondition"
                  data-testid="textarea-condition"
                  rows={4}
                  placeholder="Please describe your current symptoms, concerns, or reason for seeking medical consultation..."
                  value={formData.currentCondition}
                  onChange={(e) => handleInputChange("currentCondition", e.target.value)}
                  required
                />
              </div>

              {/* Consent and Terms */}
              <div className="mb-8 space-y-4">
                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="healthInfo"
                    data-testid="checkbox-health-info"
                    checked={consent.healthInfo}
                    onCheckedChange={(checked) => handleConsentChange("healthInfo", checked as boolean)}
                  />
                  <Label htmlFor="healthInfo" className="text-sm text-slate-600 leading-relaxed">
                    I consent to the collection and use of my health information for the purpose of receiving medical care through this telemedicine platform.
                  </Label>
                </div>
                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="emergencyCare"
                    data-testid="checkbox-emergency-care"
                    checked={consent.emergencyCare}
                    onCheckedChange={(checked) => handleConsentChange("emergencyCare", checked as boolean)}
                  />
                  <Label htmlFor="emergencyCare" className="text-sm text-slate-600 leading-relaxed">
                    I understand that telemedicine does not replace emergency care and I will seek immediate medical attention for emergencies.
                  </Label>
                </div>
                <div className="flex items-start space-x-3">
                  <Checkbox 
                    id="termsOfService"
                    data-testid="checkbox-terms"
                    checked={consent.termsOfService}
                    onCheckedChange={(checked) => handleConsentChange("termsOfService", checked as boolean)}
                  />
                  <Label htmlFor="termsOfService" className="text-sm text-slate-600 leading-relaxed">
                    I agree to the <span className="text-medical-blue hover:underline cursor-pointer">Terms of Service</span> and <span className="text-medical-blue hover:underline cursor-pointer">Privacy Policy</span>.
                  </Label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  type="submit" 
                  data-testid="button-complete-registration"
                  className="flex-1 bg-medical-blue text-white py-4 px-8 rounded-lg font-semibold hover:bg-blue-700 transition-colors h-auto"
                  disabled={registrationMutation.isPending}
                >
                  {registrationMutation.isPending ? "Creating Profile..." : "Complete Registration"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
