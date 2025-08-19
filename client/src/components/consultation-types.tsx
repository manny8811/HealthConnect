import { Video, Phone, MessageCircle, Ambulance, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface ConsultationTypesProps {
  onBooking: () => void;
}

export default function ConsultationTypes({ onBooking }: ConsultationTypesProps) {
  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold text-slate-800 mb-4">Choose Your Consultation Type</h2>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto">Flexible options to meet your healthcare needs with transparent pricing</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {/* Video Consultation */}
          <Card className="hover:shadow-lg transition-shadow border border-slate-200">
            <CardContent className="p-8 text-center">
              <div className="bg-medical-blue bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Video className="text-medical-blue h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">Video Consultation</h3>
              <p className="text-slate-600 mb-6">Face-to-face consultation with your doctor for comprehensive care</p>
              <div className="text-center mb-6">
                <span className="text-3xl font-bold text-medical-blue">₹300</span>
                <span className="text-slate-600 ml-2">per session</span>
              </div>
              <ul className="text-sm text-slate-600 space-y-2 mb-8 text-left">
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  HD Video Quality
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Screen Sharing
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Prescription Included
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Follow-up Notes
                </li>
              </ul>
              <Button 
                onClick={onBooking}
                data-testid="button-book-video"
                className="w-full bg-medical-blue text-white hover:bg-blue-700 transition-colors"
              >
                Book Video Call
              </Button>
            </CardContent>
          </Card>

          {/* Audio Consultation */}
          <Card className="hover:shadow-lg transition-shadow border border-slate-200">
            <CardContent className="p-8 text-center">
              <div className="bg-healthcare-green bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Phone className="text-healthcare-green h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">Audio Consultation</h3>
              <p className="text-slate-600 mb-6">Voice-only consultation for quick medical advice and guidance</p>
              <div className="text-center mb-6">
                <span className="text-3xl font-bold text-healthcare-green">₹200</span>
                <span className="text-slate-600 ml-2">per session</span>
              </div>
              <ul className="text-sm text-slate-600 space-y-2 mb-8 text-left">
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Crystal Clear Audio
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Quick Connection
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Prescription Included
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Medical Summary
                </li>
              </ul>
              <Button 
                onClick={onBooking}
                data-testid="button-book-audio"
                className="w-full bg-healthcare-green text-white hover:bg-green-700 transition-colors"
              >
                Book Audio Call
              </Button>
            </CardContent>
          </Card>

          {/* Chat Consultation */}
          <Card className="hover:shadow-lg transition-shadow border border-slate-200">
            <CardContent className="p-8 text-center">
              <div className="bg-purple-600 bg-opacity-10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <MessageCircle className="text-purple-600 h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-slate-800 mb-4">Chat Consultation</h3>
              <p className="text-slate-600 mb-6">Text-based consultation for non-urgent medical questions</p>
              <div className="text-center mb-6">
                <span className="text-3xl font-bold text-purple-600">₹100</span>
                <span className="text-slate-600 ml-2">per session</span>
              </div>
              <ul className="text-sm text-slate-600 space-y-2 mb-8 text-left">
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Instant Messaging
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  File Attachments
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Chat History
                </li>
                <li className="flex items-center">
                  <Check className="text-healthcare-green mr-2 h-4 w-4" />
                  Medical Advice
                </li>
              </ul>
              <Button 
                onClick={onBooking}
                data-testid="button-book-chat"
                className="w-full bg-purple-600 text-white hover:bg-purple-700 transition-colors"
              >
                Start Chat
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Emergency Consultation Banner */}
        <div className="mt-12 bg-gradient-to-r from-emergency-red to-red-700 rounded-2xl p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h3 className="text-2xl font-bold mb-2 flex items-center">
                <Ambulance className="mr-3 h-6 w-6" />
                Emergency Consultation
              </h3>
              <p className="text-red-100">Immediate medical attention when you need it most. Available 24/7 with instant doctor connection.</p>
              <p className="text-red-200 font-semibold mt-2">Starting from ₹450 - Priority access to available doctors</p>
            </div>
            <Button 
              onClick={onBooking}
              data-testid="button-emergency-book"
              className="bg-white text-emergency-red px-8 py-4 rounded-lg font-bold hover:bg-gray-50 transition-colors whitespace-nowrap h-auto"
            >
              Get Immediate Help
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
