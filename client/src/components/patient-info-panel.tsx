import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { User, Heart, AlertTriangle, Pill, FileText } from "lucide-react";

interface PatientInfoPanelProps {
  appointment: any;
}

export default function PatientInfoPanel({ appointment }: PatientInfoPanelProps) {
  const { data: patientData } = useQuery({
    queryKey: ["/api/patients", appointment.patientId],
    retry: false,
    enabled: !!appointment.patientId,
  });

  // Mock patient data for display (in real app, this would come from the API)
  const patient = patientData || {
    fullName: "Sarah Martinez",
    dateOfBirth: "1992-03-15",
    gender: "female",
    bloodType: "O+",
    height: "5'6\"",
    weight: "140 lbs",
    insurance: "Blue Cross",
    phone: "+1 (555) 123-4567",
    emergencyContact: "+1 (555) 987-6543",
    allergies: "Penicillin, Shellfish",
    currentMedications: "Lisinopril 10mg daily, Metformin 500mg twice daily",
    medicalHistory: "Type 2 diabetes diagnosed 2019, managed with Metformin. Hypertension diagnosed 2020, controlled with Lisinopril. Previous gallbladder surgery in 2018.",
  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  const parseAllergies = (allergies: string) => {
    if (!allergies) return [];
    return allergies.split(',').map(allergy => allergy.trim()).filter(Boolean);
  };

  const parseMedications = (medications: string) => {
    if (!medications) return [];
    return medications.split(',').map(med => med.trim()).filter(Boolean);
  };

  return (
    <Card className="h-fit">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Patient Information</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Patient Profile */}
        <div className="text-center">
          <img
            src="https://images.unsplash.com/photo-1494790108755-2616b612b47c?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=150"
            alt="Patient profile"
            className="w-20 h-20 rounded-full mx-auto mb-4 object-cover"
          />
          <h3 className="font-semibold text-slate-800" data-testid="text-patient-name">
            {patient.fullName}
          </h3>
          <p className="text-sm text-slate-600" data-testid="text-patient-details">
            {calculateAge(patient.dateOfBirth)} years old • {patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}
          </p>
        </div>

        {/* Basic Information */}
        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="font-medium text-slate-700">Blood Type:</span>
            <span data-testid="text-blood-type">{patient.bloodType}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-700">Height/Weight:</span>
            <span data-testid="text-vitals">{patient.height} / {patient.weight}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-700">Insurance:</span>
            <span data-testid="text-insurance">{patient.insurance}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-700">Phone:</span>
            <span data-testid="text-phone">{patient.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-700">Emergency:</span>
            <span data-testid="text-emergency">{patient.emergencyContact}</span>
          </div>
        </div>

        {/* Allergies */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-emergency-red" />
            <h4 className="font-semibold text-slate-800">Allergies</h4>
          </div>
          <div className="space-y-2">
            {parseAllergies(patient.allergies).length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {parseAllergies(patient.allergies).map((allergy, index) => (
                  <Badge 
                    key={index}
                    data-testid={`allergy-${index}`}
                    variant="destructive" 
                    className="text-xs"
                  >
                    {allergy}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500">No known allergies</p>
            )}
          </div>
        </div>

        {/* Current Medications */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Pill className="h-4 w-4 text-medical-blue" />
            <h4 className="font-semibold text-slate-800">Current Medications</h4>
          </div>
          <div className="space-y-2 text-sm">
            {parseMedications(patient.currentMedications).length > 0 ? (
              parseMedications(patient.currentMedications).map((medication, index) => (
                <div 
                  key={index}
                  data-testid={`medication-${index}`}
                  className="p-2 bg-slate-50 rounded text-slate-700"
                >
                  {medication}
                </div>
              ))
            ) : (
              <p className="text-slate-500">No current medications</p>
            )}
          </div>
        </div>

        {/* Medical History */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <FileText className="h-4 w-4 text-slate-600" />
            <h4 className="font-semibold text-slate-800">Medical History</h4>
          </div>
          <div className="text-sm text-slate-700 bg-slate-50 rounded p-3">
            <p data-testid="text-medical-history">
              {patient.medicalHistory || "No significant medical history recorded."}
            </p>
          </div>
        </div>

        {/* Current Complaint */}
        <div>
          <div className="flex items-center space-x-2 mb-3">
            <Heart className="h-4 w-4 text-healthcare-green" />
            <h4 className="font-semibold text-slate-800">Current Complaint</h4>
          </div>
          <div className="text-sm text-slate-700 bg-blue-50 border border-blue-200 rounded p-3">
            <p data-testid="text-current-complaint">
              {appointment.currentCondition}
            </p>
          </div>
        </div>

        {/* Appointment Info */}
        <div className="pt-4 border-t border-slate-200">
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-600">Appointment Type:</span>
              <span className="font-medium capitalize">{appointment.consultationType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-600">Duration:</span>
              <span className="font-medium">{appointment.duration} minutes</span>
            </div>
            {appointment.isEmergency && (
              <div className="flex justify-between">
                <span className="text-slate-600">Priority:</span>
                <Badge variant="destructive" className="text-xs">Emergency</Badge>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
