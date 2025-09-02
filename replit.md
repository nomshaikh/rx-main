# Overview

This is a full-stack web application built for managing business capabilities, process flows, and user stories with traceability matrix functionality. It's designed as a business analysis tool for tracking relationships between capabilities, processes, stories, and entities in an enterprise context. The application uses a modern React frontend with Express.js backend and PostgreSQL database for data persistence.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Components**: Shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript for type safety across the stack
- **API Design**: RESTful API with standardized JSON responses
- **Error Handling**: Centralized error middleware with proper HTTP status codes
- **Logging**: Request/response logging with performance metrics
- **Development**: Hot reloading with Vite integration in development mode

## Data Storage
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and database schema management
- **Connection**: Neon Database serverless PostgreSQL for cloud deployment
- **Storage Interface**: Abstracted storage layer with in-memory fallback for development
- **Data Models**: Strongly typed schemas shared between frontend and backend

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **Security**: Standard Express security practices with CORS and credential handling
- **Development**: Authentication stubs for development environment

## Project Structure
- **Monorepo**: Single repository with client/, server/, and shared/ directories
- **Shared Types**: Common TypeScript interfaces and schemas in shared/ directory
- **Build System**: Unified build process with separate client and server compilation
- **Development**: Single command development with concurrent client and server processes

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle ORM**: Type-safe SQL query builder and migration system
- **connect-pg-simple**: PostgreSQL session store for Express sessions

## UI and Styling
- **Radix UI**: Accessible, unstyled UI primitives for complex components
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Shadcn/ui**: Pre-built component library with consistent design patterns
- **Lucide React**: Icon library for consistent iconography

## Development Tools
- **Vite**: Fast build tool with hot module replacement and optimized bundling
- **TypeScript**: Static type checking across the entire application
- **ESBuild**: Fast JavaScript bundler for server-side code compilation
- **PostCSS**: CSS processing with Tailwind CSS and Autoprefixer

## Frontend Libraries
- **React Query**: Server state management, caching, and synchronization
- **React Hook Form**: Form handling with validation and error management
- **Date-fns**: Date manipulation and formatting utilities
- **Wouter**: Lightweight routing library for single-page application navigation

## Development Environment
- **Replit**: Cloud-based development environment with integrated tooling
- **Runtime Error Overlay**: Development-time error handling and debugging
- **Hot Reloading**: Live code updates during development