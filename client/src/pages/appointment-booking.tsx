import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Navigation from "@/components/navigation";
import CalendarPicker from "@/components/calendar-picker";
import { Calendar, User, CreditCard, Shield, Info } from "lucide-react";
import { useLocation } from "wouter";

export default function AppointmentBooking() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>("");
  const [consultationType, setConsultationType] = useState<string>("video");
  const [selectedDoctor, setSelectedDoctor] = useState<string>("");
  const [isEmergency, setIsEmergency] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<string>("card");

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

  // Check URL params for emergency booking
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('emergency') === 'true') {
      setIsEmergency(true);
    }
  }, []);

  const { data: patientProfile } = useQuery({
    queryKey: ["/api/patients/profile"],
    retry: false,
  });

  const { data: availableDoctors } = useQuery({
    queryKey: isEmergency ? ["/api/doctors/emergency"] : ["/api/doctors/available"],
    retry: false,
  });

  const { data: pricing } = useQuery({
    queryKey: ["/api/pricing"],
    retry: false,
  });

  const { data: timeSlots } = useQuery({
    queryKey: ["/api/time-slots", selectedDate?.toISOString().split('T')[0]],
    retry: false,
    enabled: !!selectedDate,
  });

  const bookingMutation = useMutation({
    mutationFn: async (bookingData: any) => {
      const response = await apiRequest("POST", "/api/appointments/book", bookingData);
      return response.json();
    },
    onSuccess: (appointment) => {
      toast({
        title: "Success",
        description: "Appointment booked successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/appointments/patient"] });
      // Redirect to checkout if payment is required
      if (appointment.totalAmount > 0) {
        setLocation(`/checkout/${appointment.id}`);
      } else {
        setLocation("/");
      }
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
        description: "Failed to book appointment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Time slots are now loaded from API

  const handleBooking = () => {
    if (!patientProfile) {
      toast({
        title: "Profile Required",
        description: "Please complete your patient profile first.",
        variant: "destructive",
      });
      setLocation("/register");
      return;
    }

    if (!selectedDate || !selectedTime || !selectedDoctor) {
      toast({
        title: "Missing Information",
        description: "Please select date, time, and doctor.",
        variant: "destructive",
      });
      return;
    }

    const appointmentDateTime = new Date(selectedDate);
    const [hours, minutes] = selectedTime.split(":");
    appointmentDateTime.setHours(parseInt(hours), parseInt(minutes || "0"));

    const bookingData = {
      doctorId: selectedDoctor,
      consultationType,
      appointmentDate: appointmentDateTime.toISOString(),
      isEmergency,
      currentCondition: patientProfile.currentCondition || "General consultation",
    };

    bookingMutation.mutate(bookingData);
  };

  const calculateTotal = () => {
    if (!pricing) return { consultation: 0, platform: 5, total: 5 };
    
    const consultationFee = isEmergency 
      ? pricing[consultationType]?.emergency || 0
      : pricing[consultationType]?.regular || 0;
    
    const platformFee = pricing.platformFee || 5;
    const total = consultationFee + platformFee;
    
    return { consultation: consultationFee, platform: platformFee, total };
  };

  const fees = calculateTotal();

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
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">
            {isEmergency ? "Emergency Consultation Booking" : "Book Your Appointment"}
          </h1>
          <p className="text-xl text-slate-600">Choose your preferred time and consultation type</p>
        </div>

        {isEmergency && (
          <Alert className="mb-8 border-emergency-red bg-red-50">
            <Info className="h-4 w-4 text-emergency-red" />
            <AlertDescription className="text-emergency-red">
              Emergency consultation booking - Priority scheduling with available doctors
            </AlertDescription>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Calendar and Time Selection */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Select Date & Time</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <CalendarPicker 
                    selectedDate={selectedDate}
                    onDateSelect={setSelectedDate}
                  />
                  
                  {selectedDate && (
                    <div>
                      <h4 className="font-semibold text-slate-800 mb-4">Available Time Slots</h4>
                      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                        {timeSlots?.map((slot: any) => (
                          <Button
                            key={slot.time}
                            data-testid={`time-slot-${slot.time}`}
                            variant={selectedTime === slot.time ? "default" : "outline"}
                            className={`py-2 px-4 text-sm ${
                              selectedTime === slot.time 
                                ? "bg-medical-blue text-white" 
                                : "border-slate-300 hover:border-medical-blue"
                            }`}
                            onClick={() => setSelectedTime(slot.time)}
                            disabled={!slot.available}
                          >
                            {slot.time}
                          </Button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Consultation Type */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Consultation Type</CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={consultationType} onValueChange={setConsultationType}>
                  <div className="space-y-4">
                    <Label className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg cursor-pointer hover:border-medical-blue has-[:checked]:border-medical-blue has-[:checked]:bg-blue-50">
                      <RadioGroupItem value="video" />
                      <div className="flex-1">
                        <div className="font-medium">Video Consultation</div>
                        <div className="text-sm text-slate-600">
                          HD video call with screen sharing - ₹{isEmergency ? pricing?.video?.emergency : pricing?.video?.regular}
                        </div>
                      </div>
                    </Label>
                    <Label className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg cursor-pointer hover:border-medical-blue has-[:checked]:border-medical-blue has-[:checked]:bg-blue-50">
                      <RadioGroupItem value="audio" />
                      <div className="flex-1">
                        <div className="font-medium">Audio Consultation</div>
                        <div className="text-sm text-slate-600">
                          Voice call consultation - ₹{isEmergency ? pricing?.audio?.emergency : pricing?.audio?.regular}
                        </div>
                      </div>
                    </Label>
                    <Label className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg cursor-pointer hover:border-medical-blue has-[:checked]:border-medical-blue has-[:checked]:bg-blue-50">
                      <RadioGroupItem value="chat" />
                      <div className="flex-1">
                        <div className="font-medium">Chat Consultation</div>
                        <div className="text-sm text-slate-600">
                          Text-based consultation - ₹{isEmergency ? pricing?.chat?.emergency : pricing?.chat?.regular}
                        </div>
                      </div>
                    </Label>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>

            {/* Doctor Selection */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Select Doctor</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Select value={selectedDoctor} onValueChange={setSelectedDoctor}>
                  <SelectTrigger data-testid="select-doctor">
                    <SelectValue placeholder="Choose an available doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableDoctors?.map((doctor: any) => (
                      <SelectItem key={doctor.id} value={doctor.id}>
                        Dr. {doctor.fullName} - {doctor.specialization}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </div>

          {/* Booking Summary */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Booking Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Date:</span>
                    <span className="font-semibold" data-testid="text-selected-date">
                      {selectedDate ? selectedDate.toLocaleDateString() : "Not selected"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Time:</span>
                    <span className="font-semibold" data-testid="text-selected-time">
                      {selectedTime || "Not selected"}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Type:</span>
                    <span className="font-semibold capitalize" data-testid="text-consultation-type">
                      {consultationType} Consultation
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Doctor:</span>
                    <span className="font-semibold" data-testid="text-selected-doctor">
                      {selectedDoctor 
                        ? `Dr. ${availableDoctors?.find((d: any) => d.id === selectedDoctor)?.fullName}`
                        : "Not selected"
                      }
                    </span>
                  </div>
                </div>

                <div className="border-t border-slate-200 pt-4 mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-600">Consultation Fee:</span>
                    <span className="font-semibold" data-testid="text-consultation-fee">
                      ₹{fees.consultation}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-600">Platform Fee:</span>
                    <span className="font-semibold" data-testid="text-platform-fee">
                      ₹{fees.platform}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-bold border-t border-slate-200 pt-2">
                    <span>Total:</span>
                    <span data-testid="text-total-amount">₹{fees.total}</span>
                  </div>
                </div>

                {/* Follow-up Notice */}
                <Alert className="mb-6 border-green-200 bg-green-50">
                  <Info className="h-4 w-4 text-healthcare-green" />
                  <AlertDescription className="text-green-800">
                    <p className="font-medium">Follow-up Policy</p>
                    <p className="text-sm">Free follow-ups for the same condition within 15 days</p>
                  </AlertDescription>
                </Alert>

                {/* Payment Method */}
                {fees.total > 0 && (
                  <div className="mb-6">
                    <Label className="block text-sm font-semibold text-slate-700 mb-3">Payment Method</Label>
                    <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                      <div className="space-y-2">
                        <Label className="flex items-center">
                          <RadioGroupItem value="card" className="mr-3" />
                          <CreditCard className="mr-2 h-4 w-4 text-slate-600" />
                          <span>Credit/Debit Card</span>
                        </Label>
                        <Label className="flex items-center">
                          <RadioGroupItem value="insurance" className="mr-3" />
                          <Shield className="mr-2 h-4 w-4 text-slate-600" />
                          <span>Insurance</span>
                        </Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                <Button 
                  onClick={handleBooking}
                  data-testid="button-complete-booking"
                  className="w-full bg-medical-blue text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors h-auto"
                  disabled={bookingMutation.isPending || !selectedDate || !selectedTime || !selectedDoctor}
                >
                  {bookingMutation.isPending 
                    ? "Booking..." 
                    : fees.total > 0 
                      ? "Complete Booking & Pay" 
                      : "Complete Booking"
                  }
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
