# Dr. Wangyle's Teleclinic

## Overview

Dr. Wangyle's Teleclinic is a specialized telemedicine platform for Dr. Wangyle's medical practice. The application enables patients to book virtual consultations with Dr. Wangyle through multiple consultation types (video, audio, chat, emergency), appointment booking with time slots, prescription management, and payment processing through Razorpay integration.

The platform focuses on a single-doctor practice, allowing patients to register, book appointments directly with Dr. Wangyle, and receive personalized medical care remotely. Dr. Wangyle can manage appointments, conduct consultations, and issue prescriptions through a dedicated dashboard.

## Recent Changes (Jan 2025)
- **Single-Doctor Practice**: Rebranded as "Dr. Wangyle's Teleclinic" for single-doctor practice
- **Payment System**: Switched from Stripe to Razorpay for Indian market compatibility
- **Pricing**: Updated to INR currency - Video (₹300/₹450), Audio (₹200/₹300), Chat (₹100/₹200), Platform fee (₹50)
- **Time Slots**: Implemented 15-minute appointment slots from 9 AM to 6 PM with 10-minute buffers
- **Demo Mode**: Complete demo system with memory storage and dummy UPI for client presentations
- **Database**: Switched to in-memory storage for demo mode (no database dependencies)
- **Authentication**: Added demo login system for instant patient/doctor access

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Session Management**: Express sessions with PostgreSQL store using connect-pg-simple
- **Build System**: esbuild for production builds, tsx for development

### Authentication System
- **Provider**: Replit Auth using OpenID Connect (OIDC)
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **User Management**: Role-based access control (patient/doctor roles)
- **Security**: HTTP-only cookies, CSRF protection, secure session handling

### Database Design
- **ORM**: Drizzle with PostgreSQL dialect
- **Schema**: Shared schema definitions between client and server
- **Tables**: Users, patients, doctors, appointments, prescriptions, follow-ups, sessions
- **Relationships**: Properly normalized with foreign key constraints
- **Migrations**: Drizzle Kit for database schema management

### Payment Processing
- **Provider**: Razorpay integration for secure payment processing (switched from Stripe)
- **Implementation**: Razorpay Checkout for frontend, Razorpay API for backend
- **Features**: Order creation, payment verification, and webhook handling
- **Currency**: Indian Rupees (INR) with UPI, cards, net banking, and wallet support
- **Demo Mode**: Dummy UPI payment system for testing without API keys

### File Structure
- **Monorepo**: Client and server code in separate directories with shared schema
- **Client**: React application in `/client` directory
- **Server**: Express backend in `/server` directory  
- **Shared**: Common types and schemas in `/shared` directory
- **Build**: Separate build processes for client (Vite) and server (esbuild)

## External Dependencies

### Core Infrastructure
- **Database**: Neon PostgreSQL (serverless) via @neondatabase/serverless
- **Authentication**: Replit OIDC for user authentication and authorization
- **Payments**: Razorpay for payment processing (supports UPI, cards, net banking, wallets)

### Communication Services
- **Email**: SendGrid for transactional emails and notifications
- **Real-time**: WebSocket support for live consultation features

### Development Tools
- **Replit Integration**: Cartographer plugin for development environment
- **Runtime Error Handling**: Replit error overlay for development debugging
- **Environment**: Replit-specific optimizations and configurations

### Frontend Dependencies
- **UI Components**: Comprehensive Radix UI component library
- **Styling**: Tailwind CSS with PostCSS processing
- **State Management**: TanStack Query for server state synchronization
- **Form Handling**: React Hook Form with Hookform resolvers for validation
- **Utility Libraries**: clsx, class-variance-authority, cmdk for enhanced functionality

### Backend Dependencies
- **Framework**: Express.js with TypeScript support
- **Database**: Drizzle ORM with PostgreSQL driver
- **Session Management**: express-session with connect-pg-simple store
- **Authentication**: OpenID Client for OIDC integration
- **Validation**: Zod for runtime type checking and validation
- **Security**: Passport.js for authentication middleware