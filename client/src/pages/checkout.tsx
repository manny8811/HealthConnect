import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useParams, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import Navigation from "@/components/navigation";
import { CreditCard, Shield, CheckCircle, AlertCircle, Wallet } from "lucide-react";

// Razorpay script loading
declare global {
  interface Window {
    Razorpay: any;
  }
}

function DummyUPIPayment({ appointment }: { appointment: any }) {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("upi");

  const confirmPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/verify-payment", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Payment Successful! 🎉",
        description: "Your appointment has been confirmed and Dr. Wangyle can see it on his dashboard!",
      });
      // Redirect to patient dashboard or confirmation page after delay
      setTimeout(() => {
        setLocation("/patient-registration?success=true");
      }, 2000);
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
        description: "Failed to process payment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleDummyPayment = async () => {
    setIsProcessing(true);
    
    // Simulate payment processing
    setTimeout(() => {
      // For demo purposes, directly mark as paid
      confirmPaymentMutation.mutate({
        razorpay_order_id: `demo_order_${Date.now()}`,
        razorpay_payment_id: `demo_payment_${Date.now()}`,
        razorpay_signature: "demo_signature",
        appointmentId: appointment.id,
      });
      setIsProcessing(false);
    }, 2000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center space-x-2 mb-2">
          <Wallet className="h-5 w-5 text-green-600" />
          <h3 className="font-semibold text-green-800">Demo Payment Mode</h3>
        </div>
        <p className="text-sm text-green-700">
          This is a demo payment system. Click "Pay Now" to simulate a successful payment.
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-sm font-medium text-slate-700">Select Payment Method</label>
          <div className="mt-2 space-y-2">
            <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="radio"
                name="paymentMethod"
                value="upi"
                checked={paymentMethod === "upi"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-blue-600"
              />
              <div>
                <div className="font-medium">UPI Payment</div>
                <div className="text-sm text-slate-500">Pay using Google Pay, PhonePe, Paytm</div>
              </div>
            </label>
            
            <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="radio"
                name="paymentMethod"
                value="card"
                checked={paymentMethod === "card"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-blue-600"
              />
              <div>
                <div className="font-medium">Credit/Debit Card</div>
                <div className="text-sm text-slate-500">Visa, Mastercard, RuPay</div>
              </div>
            </label>

            <label className="flex items-center space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-slate-50">
              <input
                type="radio"
                name="paymentMethod"
                value="netbanking"
                checked={paymentMethod === "netbanking"}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="text-blue-600"
              />
              <div>
                <div className="font-medium">Net Banking</div>
                <div className="text-sm text-slate-500">All major banks supported</div>
              </div>
            </label>
          </div>
        </div>

        {paymentMethod === "upi" && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800 font-medium mb-2">UPI ID: medicconnect@paytm</p>
            <p className="text-xs text-blue-600">
              You can scan QR code or enter the UPI ID manually in your payment app
            </p>
          </div>
        )}
      </div>
      
      <Button 
        onClick={handleDummyPayment}
        data-testid="button-pay-now"
        className="w-full bg-green-600 text-white py-4 rounded-lg font-semibold hover:bg-green-700 transition-colors h-auto"
        disabled={isProcessing || confirmPaymentMutation.isPending}
      >
        {isProcessing || confirmPaymentMutation.isPending
          ? "Processing Payment..."
          : `Pay ₹${appointment?.totalAmount || '0'} - Demo Mode`
        }
      </Button>
    </div>
  );
}

export default function Checkout() {
  const { appointmentId } = useParams();
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [orderData, setOrderData] = useState<any>(null);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => setRazorpayLoaded(true);
    script.onerror = () => {
      toast({
        title: "Payment Error",
        description: "Failed to load payment system. Please refresh and try again.",
        variant: "destructive",
      });
    };
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, [toast]);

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

  const { data: appointment, isLoading: isLoadingAppointment } = useQuery({
    queryKey: ["/api/appointments/patient"],
    retry: false,
    enabled: !!user,
    select: (appointments: any[]) => 
      appointments?.find((apt) => apt.id === appointmentId),
  });

  useEffect(() => {
    if (appointment && appointment.totalAmount > 0 && appointment.paymentStatus !== 'paid') {
      // Create Razorpay order
      apiRequest("POST", "/api/create-order", { 
        amount: parseFloat(appointment.totalAmount),
        appointmentId: appointment.id
      })
        .then((res) => res.json())
        .then((data) => {
          setOrderData(data);
        })
        .catch((error) => {
          console.error("Error creating payment order:", error);
          toast({
            title: "Payment Error",
            description: "Failed to initialize payment. Please try again.",
            variant: "destructive",
          });
        });
    }
  }, [appointment, toast]);

  if (isLoading || isLoadingAppointment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!appointment) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert className="border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-emergency-red" />
            <AlertDescription className="text-red-800">
              Appointment not found. Please check your booking and try again.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (appointment.paymentStatus === 'paid') {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-healthcare-green" />
            <AlertDescription className="text-green-800">
              This appointment has already been paid for. You will receive a confirmation email shortly.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  if (!orderData && !razorpayLoaded && appointment && appointment.totalAmount > 0) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navigation />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-slate-600">Preparing payment...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-800 mb-2">Complete Your Payment</h1>
          <p className="text-slate-600">Secure checkout for your medical consultation</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Appointment Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <span>Appointment Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-slate-600">Date & Time:</span>
                  <span className="font-semibold">
                    {new Date(appointment.appointmentDate).toLocaleDateString()} at{' '}
                    {new Date(appointment.appointmentDate).toLocaleTimeString()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Consultation Type:</span>
                  <span className="font-semibold capitalize">{appointment.consultationType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Duration:</span>
                  <span className="font-semibold">{appointment.duration} minutes</span>
                </div>
                {appointment.isEmergency && (
                  <div className="flex justify-between">
                    <span className="text-slate-600">Type:</span>
                    <span className="font-semibold text-emergency-red">Emergency Consultation</span>
                  </div>
                )}
              </div>

              <div className="border-t border-slate-200 mt-6 pt-6">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Consultation Fee:</span>
                    <span>₹{appointment.consultationFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Platform Fee:</span>
                    <span>₹{appointment.platformFee}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t border-slate-200 pt-2">
                    <span>Total Amount:</span>
                    <span data-testid="text-total-amount">₹{appointment.totalAmount}</span>
                  </div>
                </div>
              </div>

              {/* Security Notice */}
              <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Shield className="h-5 w-5 text-healthcare-green" />
                  <div>
                    <p className="text-sm font-medium text-green-800">Secure Payment</p>
                    <p className="text-xs text-green-700">
                      Your payment information is encrypted and secure. We never store your card details.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Form */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Information</CardTitle>
            </CardHeader>
            <CardContent>
              {appointment.totalAmount > 0 ? (
                <DummyUPIPayment appointment={appointment} />
              ) : (
                <div className="text-center py-8">
                  <CheckCircle className="mx-auto h-12 w-12 text-healthcare-green mb-4" />
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">No Payment Required</h3>
                  <p className="text-slate-600 mb-4">
                    This appointment is covered by your follow-up policy or is complimentary.
                  </p>
                  <Button 
                    data-testid="button-confirm-free"
                    className="bg-healthcare-green hover:bg-green-700"
                    onClick={() => window.location.href = "/"}
                  >
                    Confirm Appointment
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Additional Information */}
        <Card className="mt-8">
          <CardContent className="pt-6">
            <div className="grid md:grid-cols-2 gap-6 text-sm text-slate-600">
              <div>
                <h4 className="font-semibold text-slate-800 mb-2">What happens next?</h4>
                <ul className="space-y-1">
                  <li>• You'll receive a confirmation email with appointment details</li>
                  <li>• Join instructions will be sent 15 minutes before your appointment</li>
                  <li>• Your doctor will have access to your medical information</li>
                  <li>• Prescriptions will be sent digitally after consultation</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-800 mb-2">Cancellation Policy</h4>
                <ul className="space-y-1">
                  <li>• Free cancellation up to 2 hours before appointment</li>
                  <li>• Emergency consultations are non-refundable</li>
                  <li>• Rescheduling is available subject to doctor availability</li>
                  <li>• Follow-up consultations within 15 days are free</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
