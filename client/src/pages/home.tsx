import { useEffect } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Navigation from "@/components/navigation";
import { Calendar, User, Stethoscope, FileText, Clock, Plus } from "lucide-react";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: patientProfile } = useQuery({
    queryKey: ["/api/patients/profile"],
    retry: false,
  });

  const { data: doctorProfile } = useQuery({
    queryKey: ["/api/doctors/profile"],
    retry: false,
  });

  const { data: appointments } = useQuery({
    queryKey: user?.role === "doctor" ? ["/api/appointments/doctor"] : ["/api/appointments/patient"],
    retry: false,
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

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const isDoctor = user?.role === "doctor";
  const hasProfile = isDoctor ? doctorProfile : patientProfile;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">
            Welcome back, {user?.firstName || 'User'}!
          </h1>
          <p className="text-slate-600">
            {isDoctor ? "Manage your patients and consultations" : "Your health is our priority"}
          </p>
        </div>

        {/* Profile Setup Notice */}
        {!hasProfile && (
          <Card className="mb-8 border-blue-200 bg-blue-50">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-4">
                <User className="h-8 w-8 text-medical-blue" />
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800">Complete Your Profile</h3>
                  <p className="text-slate-600 text-sm">
                    {isDoctor 
                      ? "Set up your doctor profile to start receiving patients"
                      : "Complete your patient profile to book appointments"
                    }
                  </p>
                </div>
                <Link href="/register">
                  <Button data-testid="button-complete-profile">
                    Complete Profile
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Plus className="h-5 w-5" />
                  <span>Quick Actions</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {!isDoctor ? (
                    <>
                      <Link href="/booking">
                        <Button 
                          data-testid="button-book-consultation"
                          className="w-full h-auto p-4 bg-medical-blue hover:bg-blue-700"
                        >
                          <Calendar className="mr-2 h-5 w-5" />
                          Book Consultation
                        </Button>
                      </Link>
                      <Link href="/booking?emergency=true">
                        <Button 
                          data-testid="button-emergency-consult"
                          className="w-full h-auto p-4 bg-emergency-red hover:bg-red-700"
                        >
                          <Stethoscope className="mr-2 h-5 w-5" />
                          Emergency Consult
                        </Button>
                      </Link>
                    </>
                  ) : (
                    <>
                      <Link href="/doctor-dashboard">
                        <Button 
                          data-testid="button-view-patients"
                          className="w-full h-auto p-4 bg-medical-blue hover:bg-blue-700"
                        >
                          <User className="mr-2 h-5 w-5" />
                          View Patients
                        </Button>
                      </Link>
                      <Button 
                        data-testid="button-toggle-availability"
                        className="w-full h-auto p-4 bg-healthcare-green hover:bg-green-700"
                      >
                        <Clock className="mr-2 h-5 w-5" />
                        Toggle Availability
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Appointments */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Recent Appointments</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appointments && appointments.length > 0 ? (
                  <div className="space-y-4">
                    {appointments.slice(0, 3).map((appointment: any) => (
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
                            {new Date(appointment.appointmentDate).toLocaleDateString()} at{' '}
                            {new Date(appointment.appointmentDate).toLocaleTimeString()}
                          </p>
                          <p className="text-xs text-slate-500">
                            Status: <span className="capitalize">{appointment.status}</span>
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-medical-blue">
                            ${appointment.totalAmount}
                          </p>
                          {appointment.isEmergency && (
                            <span className="inline-block bg-emergency-red text-white text-xs px-2 py-1 rounded">
                              Emergency
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-slate-500">
                    <Calendar className="mx-auto h-12 w-12 text-slate-300 mb-4" />
                    <p>No appointments yet</p>
                    {!isDoctor && (
                      <Link href="/booking">
                        <Button 
                          data-testid="button-book-first"
                          className="mt-4"
                          variant="outline"
                        >
                          Book Your First Appointment
                        </Button>
                      </Link>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Profile Summary */}
            {hasProfile && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="h-5 w-5" />
                    <span>Profile</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-slate-600">Name</p>
                      <p className="font-medium">{hasProfile.fullName}</p>
                    </div>
                    {!isDoctor && (
                      <>
                        <div>
                          <p className="text-sm text-slate-600">Age</p>
                          <p className="font-medium">
                            {new Date().getFullYear() - new Date(hasProfile.dateOfBirth).getFullYear()} years
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-slate-600">Blood Type</p>
                          <p className="font-medium">{hasProfile.bloodType || "Not specified"}</p>
                        </div>
                      </>
                    )}
                    {isDoctor && (
                      <div>
                        <p className="text-sm text-slate-600">Specialization</p>
                        <p className="font-medium">{hasProfile.specialization}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Health Stats / Doctor Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>{isDoctor ? "Today's Stats" : "Health Overview"}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isDoctor ? (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Appointments Today</span>
                        <span className="font-semibold">
                          {appointments?.filter((apt: any) => 
                            new Date(apt.appointmentDate).toDateString() === new Date().toDateString()
                          ).length || 0}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Total Patients</span>
                        <span className="font-semibold">{appointments?.length || 0}</span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex justify-between">
                        <span className="text-slate-600">Total Consultations</span>
                        <span className="font-semibold">{appointments?.length || 0}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">This Month</span>
                        <span className="font-semibold">
                          {appointments?.filter((apt: any) => 
                            new Date(apt.createdAt).getMonth() === new Date().getMonth()
                          ).length || 0}
                        </span>
                      </div>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Quick Support */}
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <Button 
                    data-testid="button-support"
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Help Center
                  </Button>
                  <Button 
                    data-testid="button-contact"
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <User className="mr-2 h-4 w-4" />
                    Contact Support
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
