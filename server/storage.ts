import {
  users,
  patients,
  doctors,
  appointments,
  prescriptions,
  followUps,
  type User,
  type UpsertUser,
  type Patient,
  type InsertPatient,
  type Doctor,
  type InsertDoctor,
  type Appointment,
  type InsertAppointment,
  type Prescription,
  type InsertPrescription,
  type FollowUp,
  type InsertFollowUp,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, gte, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Patient operations
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByUserId(userId: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, updates: Partial<InsertPatient>): Promise<Patient>;
  
  // Doctor operations
  getDoctor(id: string): Promise<Doctor | undefined>;
  getDoctorByUserId(userId: string): Promise<Doctor | undefined>;
  getAvailableDoctors(): Promise<Doctor[]>;
  getEmergencyDoctors(): Promise<Doctor[]>;
  createDoctor(doctor: InsertDoctor): Promise<Doctor>;
  
  // Appointment operations
  getAppointment(id: string): Promise<Appointment | undefined>;
  getPatientAppointments(patientId: string): Promise<Appointment[]>;
  getDoctorAppointments(doctorId: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, updates: Partial<InsertAppointment>): Promise<Appointment>;
  
  // Prescription operations
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  getPrescriptionByAppointment(appointmentId: string): Promise<Prescription | undefined>;
  
  // Follow-up operations
  createFollowUp(followUp: InsertFollowUp): Promise<FollowUp>;
  getValidFollowUp(patientId: string, condition: string): Promise<FollowUp | undefined>;
  markFollowUpUsed(id: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient;
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.userId, userId));
    return patient;
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const [newPatient] = await db.insert(patients).values(patient).returning();
    return newPatient;
  }

  async updatePatient(id: string, updates: Partial<InsertPatient>): Promise<Patient> {
    const [updatedPatient] = await db
      .update(patients)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(patients.id, id))
      .returning();
    return updatedPatient;
  }

  async getDoctor(id: string): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctors).where(eq(doctors.id, id));
    return doctor;
  }

  async getDoctorByUserId(userId: string): Promise<Doctor | undefined> {
    const [doctor] = await db.select().from(doctors).where(eq(doctors.userId, userId));
    return doctor;
  }

  async getAvailableDoctors(): Promise<Doctor[]> {
    return await db.select().from(doctors).where(eq(doctors.isAvailable, true));
  }

  async getEmergencyDoctors(): Promise<Doctor[]> {
    return await db.select().from(doctors).where(
      and(eq(doctors.isAvailable, true), eq(doctors.emergencyAvailable, true))
    );
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    const [newDoctor] = await db.insert(doctors).values(doctor).returning();
    return newDoctor;
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment;
  }

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.patientId, patientId))
      .orderBy(desc(appointments.createdAt));
  }

  async getDoctorAppointments(doctorId: string): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.doctorId, doctorId))
      .orderBy(desc(appointments.createdAt));
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const [newAppointment] = await db.insert(appointments).values(appointment).returning();
    return newAppointment;
  }

  async updateAppointment(id: string, updates: Partial<InsertAppointment>): Promise<Appointment> {
    const [updatedAppointment] = await db
      .update(appointments)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(appointments.id, id))
      .returning();
    return updatedAppointment;
  }

  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const [newPrescription] = await db.insert(prescriptions).values(prescription).returning();
    return newPrescription;
  }

  async getPrescriptionByAppointment(appointmentId: string): Promise<Prescription | undefined> {
    const [prescription] = await db
      .select()
      .from(prescriptions)
      .where(eq(prescriptions.appointmentId, appointmentId));
    return prescription;
  }

  async createFollowUp(followUp: InsertFollowUp): Promise<FollowUp> {
    const [newFollowUp] = await db.insert(followUps).values(followUp).returning();
    return newFollowUp;
  }

  async getValidFollowUp(patientId: string, condition: string): Promise<FollowUp | undefined> {
    const [followUp] = await db
      .select()
      .from(followUps)
      .where(
        and(
          eq(followUps.patientId, patientId),
          eq(followUps.condition, condition),
          eq(followUps.isUsed, false),
          gte(followUps.validUntil, new Date())
        )
      );
    return followUp;
  }

  async markFollowUpUsed(id: string): Promise<void> {
    await db.update(followUps).set({ isUsed: true }).where(eq(followUps.id, id));
  }
}

// Memory Storage for Demo/Development
export class MemoryStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private patients: Map<string, Patient> = new Map();
  private doctors: Map<string, Doctor> = new Map();
  private appointments: Map<string, Appointment> = new Map();
  private prescriptions: Map<string, Prescription> = new Map();
  private followUps: Map<string, FollowUp> = new Map();

  constructor() {
    // Initialize with demo data for Dr. Wangyle
    this.initializeDemoData();
  }

  private initializeDemoData() {
    // Create Dr. Wangyle as the default doctor
    const drWangyle: Doctor = {
      id: "dr-wangyle",
      userId: "dr-wangyle-user",
      fullName: "Dr. Wangyle",
      specialization: "General Medicine & Family Care",
      licenseNumber: "MED12345",
      experience: 15,
      isAvailable: true,
      emergencyAvailable: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.doctors.set(drWangyle.id, drWangyle);

    // Create demo user for Dr. Wangyle
    const doctorUser: User = {
      id: "dr-wangyle-user",
      firstName: "Dr. Wangyle",
      lastName: "",
      email: "dr.wangyle@teleclinic.com",
      profileImageUrl: null,
      role: "doctor",
      createdAt: new Date(),
      updatedAt: new Date()
    };
    
    this.users.set(doctorUser.id, doctorUser);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id);
    const user: User = {
      id: userData.id,
      email: userData.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      profileImageUrl: userData.profileImageUrl,
      role: userData.role,
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    };
    this.users.set(userData.id, user);
    return user;
  }

  // Patient operations
  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    return Array.from(this.patients.values()).find(p => p.userId === userId);
  }

  async createPatient(patient: InsertPatient): Promise<Patient> {
    const newPatient: Patient = {
      id: `patient-${Date.now()}`,
      userId: patient.userId,
      fullName: patient.fullName,
      dateOfBirth: patient.dateOfBirth,
      gender: patient.gender,
      phone: patient.phone,
      emergencyContact: patient.emergencyContact || null,
      address: patient.address,
      medicalHistory: patient.medicalHistory,
      allergies: patient.allergies,
      currentMedications: patient.currentMedications,
      insuranceProvider: patient.insuranceProvider,
      insurancePolicyNumber: patient.insurancePolicyNumber,
      emergencyContactName: patient.emergencyContactName,
      emergencyContactRelation: patient.emergencyContactRelation,
      patientType: patient.patientType,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.patients.set(newPatient.id, newPatient);
    return newPatient;
  }

  async updatePatient(id: string, updates: Partial<InsertPatient>): Promise<Patient> {
    const existing = this.patients.get(id);
    if (!existing) throw new Error("Patient not found");
    
    const updated: Patient = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.patients.set(id, updated);
    return updated;
  }

  // Doctor operations
  async getDoctor(id: string): Promise<Doctor | undefined> {
    return this.doctors.get(id);
  }

  async getDoctorByUserId(userId: string): Promise<Doctor | undefined> {
    return Array.from(this.doctors.values()).find(d => d.userId === userId);
  }

  async getAvailableDoctors(): Promise<Doctor[]> {
    return Array.from(this.doctors.values()).filter(d => d.isAvailable);
  }

  async getEmergencyDoctors(): Promise<Doctor[]> {
    return Array.from(this.doctors.values()).filter(d => d.emergencyAvailable && d.isAvailable);
  }

  async createDoctor(doctor: InsertDoctor): Promise<Doctor> {
    const newDoctor: Doctor = {
      id: `doctor-${Date.now()}`,
      userId: doctor.userId,
      fullName: doctor.fullName,
      specialization: doctor.specialization,
      licenseNumber: doctor.licenseNumber,
      experience: doctor.experience || null,
      isAvailable: doctor.isAvailable || null,
      emergencyAvailable: doctor.emergencyAvailable || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.doctors.set(newDoctor.id, newDoctor);
    return newDoctor;
  }

  // Appointment operations
  async getAppointment(id: string): Promise<Appointment | undefined> {
    return this.appointments.get(id);
  }

  async getPatientAppointments(patientId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter(a => a.patientId === patientId)
      .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());
  }

  async getDoctorAppointments(doctorId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values())
      .filter(a => a.doctorId === doctorId)
      .sort((a, b) => new Date(b.appointmentDate).getTime() - new Date(a.appointmentDate).getTime());
  }

  async createAppointment(appointment: InsertAppointment): Promise<Appointment> {
    const newAppointment: Appointment = {
      id: `appointment-${Date.now()}`,
      status: "scheduled",
      patientId: appointment.patientId,
      doctorId: appointment.doctorId,
      consultationType: appointment.consultationType,
      appointmentDate: appointment.appointmentDate,
      duration: appointment.duration || null,
      currentCondition: appointment.currentCondition,
      isEmergency: appointment.isEmergency,
      consultationFee: appointment.consultationFee,
      platformFee: appointment.platformFee,
      totalAmount: appointment.totalAmount,
      paymentStatus: appointment.paymentStatus,
      paymentIntentId: appointment.paymentIntentId || null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.appointments.set(newAppointment.id, newAppointment);
    return newAppointment;
  }

  async updateAppointment(id: string, updates: Partial<InsertAppointment>): Promise<Appointment> {
    const existing = this.appointments.get(id);
    if (!existing) throw new Error("Appointment not found");
    
    const updated: Appointment = {
      ...existing,
      ...updates,
      updatedAt: new Date(),
    };
    this.appointments.set(id, updated);
    return updated;
  }

  // Prescription operations
  async createPrescription(prescription: InsertPrescription): Promise<Prescription> {
    const newPrescription: Prescription = {
      id: `prescription-${Date.now()}`,
      appointmentId: prescription.appointmentId,
      medications: prescription.medications,
      notes: prescription.notes || null,
      followUpDate: prescription.followUpDate || null,
      followUpType: prescription.followUpType || null,
      createdAt: new Date(),
    };
    this.prescriptions.set(newPrescription.id, newPrescription);
    return newPrescription;
  }

  async getPrescriptionByAppointment(appointmentId: string): Promise<Prescription | undefined> {
    return Array.from(this.prescriptions.values()).find(p => p.appointmentId === appointmentId);
  }

  // Follow-up operations
  async createFollowUp(followUp: InsertFollowUp): Promise<FollowUp> {
    const newFollowUp: FollowUp = {
      id: `followup-${Date.now()}`,
      patientId: followUp.patientId,
      originalAppointmentId: followUp.originalAppointmentId,
      condition: followUp.condition,
      validUntil: followUp.validUntil,
      isUsed: followUp.isUsed || null,
      createdAt: new Date(),
    };
    this.followUps.set(newFollowUp.id, newFollowUp);
    return newFollowUp;
  }

  async getValidFollowUp(patientId: string, condition: string): Promise<FollowUp | undefined> {
    const now = new Date();
    return Array.from(this.followUps.values()).find(f => 
      f.patientId === patientId && 
      f.condition === condition && 
      !f.isUsed && 
      new Date(f.validUntil) >= now
    );
  }

  async markFollowUpUsed(id: string): Promise<void> {
    const followUp = this.followUps.get(id);
    if (followUp) {
      followUp.isUsed = true;
    }
  }

  // Helper method to get doctor by ID (for appointments)
  async getDoctorById(id: string): Promise<Doctor | undefined> {
    return this.getDoctor(id);
  }
}

// Use memory storage for demo (switch to DatabaseStorage for production)
export const storage = new MemoryStorage();
