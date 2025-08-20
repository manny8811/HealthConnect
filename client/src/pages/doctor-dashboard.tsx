import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import PatientInfoPanel from "@/components/patient-info-panel";
import PrescriptionForm from "@/components/prescription-form";
import { Video, Mic, Phone, Users, Clock, Play, Pause } from "lucide-react";

export default function DoctorDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [consultationTimer, setConsultationTimer] = useState(0);
  const [isConsultationActive, setIsConsultationActive] = useState(false);
  const [consultationNotes, setConsultationNotes] = useState("");

  useEffect(() => {
    if (!isLoading && (!user || (user as any).role !== "doctor")) {
      toast({
        title: "Unauthorized",
        description: "Access denied. Doctor credentials required.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [user, isLoading, toast]);

  const { data: doctorProfile } = useQuery({
    queryKey: ["/api/doctors/profile"],
    retry: false,
  });

  const { data: appointments } = useQuery({
    queryKey: ["/api/appointments/doctor"],
    retry: false,
  });

  const updateAppointmentMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const response = await apiRequest("PUT", `/api/appointments/${id}/status`, { status });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/appointments/doctor"] });
      toast({
        title: "Success",
        description: "Appointment status updated successfully!",
      });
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
        description: "Failed to update appointment status.",
        variant: "destructive",
      });
    },
  });

  // Timer effect for consultation
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isConsultationActive) {
      interval = setInterval(() => {
        setConsultationTimer((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isConsultationActive]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const startConsultation = (appointment: any) => {
    setSelectedAppointment(appointment);
    setIsConsultationActive(true);
    setConsultationTimer(0);
    updateAppointmentMutation.mutate({ id: appointment.id, status: "in-progress" });
  };

  const endConsultation = () => {
    if (selectedAppointment) {
      updateAppointmentMutation.mutate({ id: selectedAppointment.id, status: "completed" });
      setSelectedAppointment(null);
      setIsConsultationActive(false);
      setConsultationTimer(0);
      setConsultationNotes("");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const todaysAppointments = (appointments as any[])?.filter((apt: any) => 
    new Date(apt.appointmentDate).toDateString() === new Date().toDateString()
  ) || [];

  const upcomingAppointments = (appointments as any[])?.filter((apt: any) => 
    apt.status === "scheduled" && new Date(apt.appointmentDate) > new Date()
  ) || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Doctor Dashboard
          </h1>
          <p className="text-slate-600">
            Welcome back, Dr. {(doctorProfile as any)?.fullName || (user as any)?.firstName}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Users className="h-8 w-8 text-medical-blue" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">{todaysAppointments.length}</p>
                  <p className="text-sm text-slate-600">Today's Appointments</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Clock className="h-8 w-8 text-healthcare-green" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">{upcomingAppointments.length}</p>
                  <p className="text-sm text-slate-600">Upcoming</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <Video className="h-8 w-8 text-purple-600" />
                <div>
                  <p className="text-2xl font-bold text-slate-800">
                    {(appointments as any[])?.filter((apt: any) => apt.status === "completed").length || 0}
                  </p>
                  <p className="text-sm text-slate-600">Total Patients</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <div className={`w-3 h-3 rounded-full ${(doctorProfile as any)?.isAvailable ? 'bg-healthcare-green animate-pulse' : 'bg-slate-400'}`}></div>
                <div>
                  <p className="text-lg font-bold text-slate-800">
                    {(doctorProfile as any)?.isAvailable ? 'Available' : 'Offline'}
                  </p>
                  <p className="text-sm text-slate-600">Status</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {selectedAppointment ? (
          /* Active Consultation View */
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Patient Information Panel */}
            <PatientInfoPanel appointment={selectedAppointment} />

            {/* Main Consultation Area */}
            <div className="lg:col-span-2">
              <Card className="mb-6">
                <CardContent className="p-6">
                  {/* Video Consultation Interface */}
                  <div className="mb-6">
                    <div className="relative bg-slate-900 rounded-xl overflow-hidden aspect-video">
                      <div className="absolute inset-0 flex items-center justify-center">
                        <img
                          src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=300"
                          alt="Doctor during video consultation"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Patient video thumbnail */}
                      <div className="absolute bottom-4 right-4 w-32 h-24 bg-slate-700 rounded-lg overflow-hidden">
                        <img
                          src="https://images.unsplash.com/photo-1494790108755-2616b612b47c?ixlib=rb-4.0.3&auto=format&fit=crop&w=150&h=100"
                          alt="Patient video feed"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {/* Video Controls */}
                      <div className="absolute bottom-4 left-4 flex space-x-2">
                        <Button
                          size="icon"
                          data-testid="button-toggle-mic"
                          className="bg-slate-800 bg-opacity-50 text-white hover:bg-opacity-70"
                        >
                          <Mic className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          data-testid="button-toggle-video"
                          className="bg-slate-800 bg-opacity-50 text-white hover:bg-opacity-70"
                        >
                          <Video className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          data-testid="button-end-call"
                          onClick={endConsultation}
                          className="bg-emergency-red text-white hover:bg-red-700"
                        >
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Current Complaint */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-slate-800 mb-3">Current Complaint</h4>
                    <div className="bg-slate-50 rounded-lg p-4">
                      <p className="text-slate-700">{selectedAppointment.currentCondition}</p>
                    </div>
                  </div>

                  {/* Consultation Notes */}
                  <div className="mb-6">
                    <h4 className="font-semibold text-slate-800 mb-3">Consultation Notes</h4>
                    <textarea
                      data-testid="textarea-consultation-notes"
                      rows={4}
                      placeholder="Enter consultation notes, observations, and recommendations..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-medical-blue focus:border-transparent resize-none"
                      value={consultationNotes}
                      onChange={(e) => setConsultationNotes(e.target.value)}
                    />
                  </div>

                  {/* Consultation Timer */}
                  <div className="flex items-center justify-between bg-blue-50 rounded-lg p-4">
                    <div className="flex items-center space-x-2">
                      <Clock className="text-medical-blue h-5 w-5" />
                      <span className="font-medium text-slate-800">Consultation Time:</span>
                      <span className="font-mono text-medical-blue" data-testid="text-timer">
                        {formatTime(consultationTimer)}
                      </span>
                    </div>
                    <div className="text-sm text-slate-600">
                      Started at {new Date(selectedAppointment.appointmentDate).toLocaleTimeString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Prescription Panel */}
            <PrescriptionForm 
              appointmentId={selectedAppointment.id}
              onComplete={() => {
                endConsultation();
                toast({
                  title: "Consultation Completed",
                  description: "Prescription sent to patient successfully!",
                });
              }}
            />
          </div>
        ) : (
          /* Appointment List View */
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Today's Appointments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Clock className="h-5 w-5" />
                  <span>Today's Appointments</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {todaysAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {todaysAppointments.map((appointment: any) => (
                      <div 
                        key={appointment.id}
                        data-testid={`appointment-${appointment.id}`}
                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-slate-800">
                            {appointment.consultationType.charAt(0).toUpperCase() + appointment.consultationType.slice(1)} Consultation
                          </p>
                          <p className="text-sm text-slate-600">
                            {new Date(appointment.appointmentDate).toLocaleTimeString()}
                          </p>
                          <p className="text-xs text-slate-500 capitalize">
                            Status: {appointment.status}
                          </p>
                          {appointment.isEmergency && (
                            <span className="inline-block bg-emergency-red text-white text-xs px-2 py-1 rounded mt-1">
                              Emergency
                            </span>
                          )}
                        </div>
                        <div className="flex flex-col space-y-2">
                          {appointment.status === "scheduled" && (
                            <Button
                              data-testid={`button-start-${appointment.id}`}
                              onClick={() => startConsultation(appointment)}
                              className="bg-medical-blue hover:bg-blue-700"
                              size="sm"
                            >
                              <Play className="mr-2 h-4 w-4" />
                              Start
                            </Button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <Clock className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                    <p>No appointments scheduled for today</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upcoming Appointments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Users className="h-5 w-5" />
                  <span>Upcoming Appointments</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {upcomingAppointments.length > 0 ? (
                  <div className="space-y-4">
                    {upcomingAppointments.slice(0, 5).map((appointment: any) => (
                      <div 
                        key={appointment.id}
                        data-testid={`upcoming-${appointment.id}`}
                        className="flex items-center justify-between p-4 border border-slate-200 rounded-lg"
                      >
                        <div>
                          <p className="font-medium text-slate-800">
                            {appointment.consultationType.charAt(0).toUpperCase() + appointment.consultationType.slice(1)} Consultation
                          </p>
                          <p className="text-sm text-slate-600">
                            {new Date(appointment.appointmentDate).toLocaleDateString()} at{' '}
                            {new Date(appointment.appointmentDate).toLocaleTimeString()}
                          </p>
                          {appointment.isEmergency && (
                            <span className="inline-block bg-emergency-red text-white text-xs px-2 py-1 rounded mt-1">
                              Emergency
                            </span>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-medical-blue">
                            ${appointment.totalAmount}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <Users className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                    <p>No upcoming appointments</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
