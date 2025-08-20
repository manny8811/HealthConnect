import type { Express } from "express";
import { createServer, type Server } from "http";
import Razorpay from "razorpay";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertPatientSchema, insertAppointmentSchema, insertPrescriptionSchema } from "@shared/schema";
import { z } from "zod";

// Razorpay will be initialized when keys are provided
let razorpay: Razorpay | null = null;

function initializeRazorpay() {
  if (process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    razorpay = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });
  }
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Demo login endpoints for client presentation
  app.post('/api/demo/login', async (req, res) => {
    const { role } = req.body;
    
    try {
      if (role === 'doctor') {
        // Demo login as Dr. Wangyle
        const demoUser = {
          id: "dr-wangyle-user",
          firstName: "Dr. Wangyle",
          lastName: "",
          email: "dr.wangyle@teleclinic.com",
          profileImageUrl: null,
          role: "doctor"
        };
        
        await storage.upsertUser(demoUser);
        
        // Create Dr. Wangyle's profile if not exists
        const existingDoctor = await storage.getDoctorByUserId(demoUser.id);
        if (!existingDoctor) {
          await storage.createDoctor({
            userId: demoUser.id,
            fullName: "Dr. Wangyle",
            specialization: "General Medicine & Family Care",
            experience: "15+ years",
            rating: "4.9",
            consultationFee: "300",
            isAvailable: true,
            bio: "Dr. Wangyle is a dedicated family physician with over 15 years of experience providing comprehensive healthcare. Specializes in preventive care, chronic disease management, and telehealth consultations."
          });
        }
        
        (req.session as any).user = {
          claims: { sub: demoUser.id },
          access_token: "demo-token",
          refresh_token: "demo-refresh",
          expires_at: Math.floor(Date.now() / 1000) + 3600
        };
        
        res.json({ success: true, user: demoUser });
      } else {
        // Demo login as patient
        const demoUser = {
          id: `demo-patient-${Date.now()}`,
          firstName: "Demo",
          lastName: "Patient",
          email: "demo.patient@example.com",
          profileImageUrl: null,
          role: "patient"
        };
        
        await storage.upsertUser(demoUser);
        (req.session as any).user = {
          claims: { sub: demoUser.id },
          access_token: "demo-token",
          refresh_token: "demo-refresh",
          expires_at: Math.floor(Date.now() / 1000) + 3600
        };
        
        res.json({ success: true, user: demoUser });
      }
    } catch (error) {
      console.error("Demo login error:", error);
      res.status(500).json({ success: false, error: "Demo login failed" });
    }
  });

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Patient routes
  app.get('/api/patients/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patient = await storage.getPatientByUserId(userId);
      res.json(patient);
    } catch (error) {
      console.error("Error fetching patient profile:", error);
      res.status(500).json({ message: "Failed to fetch patient profile" });
    }
  });

  app.post('/api/patients/register', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patientData = insertPatientSchema.parse({ ...req.body, userId });
      const patient = await storage.createPatient(patientData);
      res.json(patient);
    } catch (error) {
      console.error("Error creating patient:", error);
      res.status(500).json({ message: "Failed to create patient profile" });
    }
  });

  // Doctor routes
  app.get('/api/doctors/available', async (req, res) => {
    try {
      const doctors = await storage.getAvailableDoctors();
      res.json(doctors);
    } catch (error) {
      console.error("Error fetching available doctors:", error);
      res.status(500).json({ message: "Failed to fetch available doctors" });
    }
  });

  app.get('/api/doctors/emergency', async (req, res) => {
    try {
      const doctors = await storage.getEmergencyDoctors();
      res.json(doctors);
    } catch (error) {
      console.error("Error fetching emergency doctors:", error);
      res.status(500).json({ message: "Failed to fetch emergency doctors" });
    }
  });

  app.get('/api/doctors/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const doctor = await storage.getDoctorByUserId(userId);
      res.json(doctor);
    } catch (error) {
      console.error("Error fetching doctor profile:", error);
      res.status(500).json({ message: "Failed to fetch doctor profile" });
    }
  });

  // Appointment routes
  app.get('/api/appointments/patient', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patient = await storage.getPatientByUserId(userId);
      if (!patient) {
        return res.status(404).json({ message: "Patient profile not found" });
      }
      const appointments = await storage.getPatientAppointments(patient.id);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching patient appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.get('/api/appointments/doctor', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const doctor = await storage.getDoctorByUserId(userId);
      if (!doctor) {
        return res.status(404).json({ message: "Doctor profile not found" });
      }
      const appointments = await storage.getDoctorAppointments(doctor.id);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching doctor appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.post('/api/appointments/book', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const patient = await storage.getPatientByUserId(userId);
      if (!patient) {
        return res.status(404).json({ message: "Patient profile not found" });
      }

      // Check for valid follow-up
      const { currentCondition, isEmergency, consultationType } = req.body;
      const validFollowUp = await storage.getValidFollowUp(patient.id, currentCondition);

      let consultationFee = 0;
      if (!validFollowUp) {
        // Calculate fees based on consultation type (in INR)
        switch (consultationType) {
          case 'video':
            consultationFee = isEmergency ? 450 : 300;
            break;
          case 'audio':
            consultationFee = isEmergency ? 300 : 200;
            break;
          case 'chat':
            consultationFee = isEmergency ? 200 : 100;
            break;
          default:
            return res.status(400).json({ message: "Invalid consultation type" });
        }
      }

      const platformFee = 50;
      const totalAmount = consultationFee + platformFee;

      const appointmentData = insertAppointmentSchema.parse({
        ...req.body,
        patientId: patient.id,
        consultationFee: consultationFee.toString(),
        platformFee: platformFee.toString(),
        totalAmount: totalAmount.toString(),
      });

      const appointment = await storage.createAppointment(appointmentData);

      // Mark follow-up as used if applicable
      if (validFollowUp) {
        await storage.markFollowUpUsed(validFollowUp.id);
      }

      res.json(appointment);
    } catch (error) {
      console.error("Error booking appointment:", error);
      res.status(500).json({ message: "Failed to book appointment" });
    }
  });

  app.put('/api/appointments/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const appointment = await storage.updateAppointment(id, { status });
      res.json(appointment);
    } catch (error) {
      console.error("Error updating appointment status:", error);
      res.status(500).json({ message: "Failed to update appointment status" });
    }
  });

  // Prescription routes
  app.post('/api/prescriptions/create', isAuthenticated, async (req: any, res) => {
    try {
      const prescriptionData = insertPrescriptionSchema.parse(req.body);
      const prescription = await storage.createPrescription(prescriptionData);

      // Create follow-up if appointment is completed
      const appointment = await storage.getAppointment(prescriptionData.appointmentId);
      if (appointment) {
        const followUpValidUntil = new Date();
        followUpValidUntil.setDate(followUpValidUntil.getDate() + 15);

        await storage.createFollowUp({
          patientId: appointment.patientId,
          originalAppointmentId: appointment.id,
          condition: appointment.currentCondition,
          validUntil: followUpValidUntil,
          isUsed: false,
        });

        // Update appointment status to completed
        await storage.updateAppointment(appointment.id, { status: 'completed' });
      }

      res.json(prescription);
    } catch (error) {
      console.error("Error creating prescription:", error);
      res.status(500).json({ message: "Failed to create prescription" });
    }
  });

  app.get('/api/prescriptions/:appointmentId', isAuthenticated, async (req: any, res) => {
    try {
      const { appointmentId } = req.params;
      const prescription = await storage.getPrescriptionByAppointment(appointmentId);
      res.json(prescription);
    } catch (error) {
      console.error("Error fetching prescription:", error);
      res.status(500).json({ message: "Failed to fetch prescription" });
    }
  });

  // Razorpay payment routes
  app.post("/api/create-order", isAuthenticated, async (req, res) => {
    try {
      initializeRazorpay();
      
      if (!razorpay) {
        return res.status(500).json({ 
          message: "Payment service not configured. Please contact support." 
        });
      }

      const { amount, appointmentId } = req.body;
      const order = await razorpay.orders.create({
        amount: Math.round(amount * 100), // Convert to paise (INR cents)
        currency: "INR",
        receipt: `apt_${appointmentId}_${Date.now()}`,
        notes: {
          appointmentId: appointmentId
        }
      });
      
      res.json({ 
        orderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: process.env.RAZORPAY_KEY_ID
      });
    } catch (error: any) {
      console.error("Error creating Razorpay order:", error);
      res.status(500).json({ message: "Error creating payment order: " + error.message });
    }
  });

  app.post('/api/verify-payment', isAuthenticated, async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, appointmentId } = req.body;
      
      // Check if this is a demo payment (starts with "demo_")
      if (razorpay_payment_id.startsWith("demo_")) {
        console.log("Processing demo payment for appointment:", appointmentId);
        // For demo mode, always mark as paid without verification
        await storage.updateAppointment(appointmentId, {
          paymentStatus: 'paid',
          paymentIntentId: razorpay_payment_id,
          status: 'scheduled', // Make sure it's scheduled for doctor to see
        });
        res.json({ success: true, verified: true, demo: true });
        return;
      }
      
      initializeRazorpay();
      if (!razorpay) {
        // Fallback to demo mode if Razorpay not configured
        console.log("Razorpay not configured, using demo mode for appointment:", appointmentId);
        await storage.updateAppointment(appointmentId, {
          paymentStatus: 'paid',
          paymentIntentId: razorpay_payment_id,
          status: 'scheduled',
        });
        res.json({ success: true, verified: true, demo: true });
        return;
      }

      // Verify payment signature for real payments
      const crypto = await import('crypto');
      const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!);
      hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
      const generatedSignature = hmac.digest('hex');

      if (generatedSignature === razorpay_signature) {
        // Payment is verified, update appointment
        await storage.updateAppointment(appointmentId, {
          paymentStatus: 'paid',
          paymentIntentId: razorpay_payment_id,
          status: 'scheduled',
        });
        res.json({ success: true, verified: true });
      } else {
        res.status(400).json({ success: false, message: "Payment verification failed" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Consultation pricing (INR)
  app.get('/api/pricing', (req, res) => {
    const pricing = {
      video: { regular: 300, emergency: 450 },
      audio: { regular: 200, emergency: 300 },
      chat: { regular: 100, emergency: 200 },
      platformFee: 50,
    };
    res.json(pricing);
  });

  // Available time slots
  app.get('/api/time-slots', (req, res) => {
    const { date } = req.query;
    const slots = [];
    
    // Generate 15-minute slots from 9 AM to 6 PM with 10-minute buffer
    for (let hour = 9; hour < 18; hour++) {
      for (let minute = 0; minute < 60; minute += 25) { // 15 min slot + 10 min buffer
        if (hour === 17 && minute > 35) break; // Stop before 6 PM
        
        const timeSlot = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push({
          time: timeSlot,
          available: true, // For demo purposes, all slots are available
          duration: 15
        });
      }
    }
    
    res.json(slots);
  });

  const httpServer = createServer(app);
  return httpServer;
}
