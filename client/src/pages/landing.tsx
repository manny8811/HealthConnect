import { Stethoscope, Video, Phone, MessageCircle, Ambulance, Shield, Clock, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/navigation";
import ConsultationTypes from "@/components/consultation-types";

export default function Landing() {
  const handleGetStarted = () => {
    // Default to patient demo for now
    handleDemoLogin("patient");
  };

  const handleDemoLogin = async (role: string) => {
    try {
      const response = await fetch("/api/demo/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role })
      });
      if (response.ok) {
        window.location.href = "/";
      }
    } catch (error) {
      console.error("Demo login failed:", error);
    }
  };

  const handleEmergencyConsult = () => {
    handleDemoLogin("patient");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-medical-blue to-blue-700 text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
                Dr. Wangyle's <br/>
                <span className="text-blue-200">Teleclinic</span>
              </h1>
              <p className="text-xl text-blue-100 mb-8 leading-relaxed">
                Connect with Dr. Wangyle for professional medical consultations, prescriptions, and follow-up care from the comfort of your home.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleGetStarted}
                  data-testid="button-consultation"
                  className="bg-white text-medical-blue px-8 py-4 rounded-lg font-semibold hover:bg-gray-50 transition-colors h-auto"
                >
                  Book Consultation
                </Button>
                <Button
                  onClick={handleEmergencyConsult}
                  data-testid="button-emergency"
                  className="bg-emergency-red text-white px-8 py-4 rounded-lg font-semibold hover:bg-red-700 transition-colors h-auto"
                >
                  <Ambulance className="mr-2 h-5 w-5" />
                  Emergency Consult
                </Button>
              </div>
              <div className="flex items-center mt-8 space-x-6 text-blue-100">
                <div className="flex items-center">
                  <Shield className="mr-2 h-4 w-4" />
                  <span className="text-sm">HIPAA Compliant</span>
                </div>
                <div className="flex items-center">
                  <Clock className="mr-2 h-4 w-4" />
                  <span className="text-sm">24/7 Available</span>
                </div>
                <div className="flex items-center">
                  <Award className="mr-2 h-4 w-4" />
                  <span className="text-sm">Licensed Doctor</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1559757148-5c350d0d3c56?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600"
                alt="Professional doctor conducting online consultation"
                className="rounded-xl shadow-2xl w-full h-auto"
              />
              <div className="absolute -bottom-6 -left-6 bg-white rounded-lg p-4 shadow-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-healthcare-green rounded-full animate-pulse"></div>
                  <span className="text-slate-700 font-medium">Dr. Wangyle Available</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Consultation Types */}
      <ConsultationTypes onBooking={handleGetStarted} />

      {/* Features Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Why Choose Dr. Wangyle's Teleclinic?</h2>
            <p className="text-xl text-slate-600 max-w-2xl mx-auto">Personalized healthcare that puts your convenience and safety first</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-medical-blue bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="text-medical-blue h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">Secure & Private</h3>
              <p className="text-slate-600">HIPAA-compliant platform ensuring your medical data stays private and secure</p>
            </div>
            
            <div className="text-center">
              <div className="bg-healthcare-green bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Clock className="text-healthcare-green h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">Available 24/7</h3>
              <p className="text-slate-600">Emergency consultations available round the clock with qualified doctors</p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-600 bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="text-purple-600 h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">Licensed Doctors</h3>
              <p className="text-slate-600">All our doctors are licensed professionals with verified credentials</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-6">Ready for Your Demo?</h2>
          <p className="text-xl text-slate-600 mb-8">Experience Dr. Wangyle's Teleclinic - perfect for client presentations</p>
          <div className="space-y-4 max-w-md mx-auto">
            <Button
              onClick={() => handleDemoLogin("patient")}
              data-testid="button-demo-patient"
              className="bg-medical-blue text-white px-8 py-4 rounded-lg font-semibold hover:bg-blue-700 transition-colors h-auto text-lg w-full"
            >
              Demo as Patient
            </Button>
            <Button
              onClick={() => handleDemoLogin("doctor")}
              data-testid="button-demo-doctor"
              variant="outline"
              className="border-medical-blue text-medical-blue hover:bg-blue-50 px-8 py-4 rounded-lg font-semibold transition-colors h-auto text-lg w-full"
            >
              Demo as Dr. Wangyle
            </Button>
            <p className="text-sm text-slate-500 text-center">
              No signup required - instant demo access!
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-800 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <Stethoscope className="text-medical-blue h-8 w-8" />
                <span className="font-bold text-xl">Dr. Wangyle's Teleclinic</span>
              </div>
              <p className="text-slate-300 mb-6">Personalized telemedicine practice offering professional medical consultations, prescriptions, and follow-up care.</p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-6">Services</h3>
              <ul className="space-y-3 text-slate-300">
                <li><button className="hover:text-white transition-colors text-left" onClick={() => handleDemoLogin("patient")}>Video Consultations</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => handleDemoLogin("patient")}>Audio Consultations</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => handleDemoLogin("patient")}>Chat Support</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => handleDemoLogin("patient")}>Emergency Care</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => handleDemoLogin("patient")}>Prescription Services</button></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-6">Support</h3>
              <ul className="space-y-3 text-slate-300">
                <li><button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Help Center would open here")}>Help Center</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Privacy Policy would open here")}>Privacy Policy</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Terms of Service would open here")}>Terms of Service</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Insurance info would open here")}>Insurance</button></li>
                <li><button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Contact form would open here")}>Contact Us</button></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-6">Contact</h3>
              <div className="space-y-3 text-slate-300">
                <div className="flex items-center">
                  <Phone className="mr-3 h-4 w-4" />
                  <button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Would dial +91 98765 43210")}>+91 98765 43210</button>
                </div>
                <div className="flex items-center">
                  <button className="hover:text-white transition-colors text-left" onClick={() => alert("Demo: Would open email to dr.wangyle@teleclinic.com")}>dr.wangyle@teleclinic.com</button>
                </div>
                <div className="flex items-center">
                  <Clock className="mr-3 h-4 w-4" />
                  <span>24/7 Emergency Support</span>
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-700 mt-12 pt-8 text-center text-slate-400">
            <p>&copy; 2025 Dr. Wangyle's Teleclinic. All rights reserved. Licensed healthcare platform.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
