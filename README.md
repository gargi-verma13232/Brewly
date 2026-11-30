<div align="center">

# BREWLY

### Discover. Explore. Sip.

A location-based cafe discovery platform that helps users explore cafes, discover new places and find relevant information through an integrated search and mapping experience.

**Full-Stack Web Application**

<br/>

![Development Status](https://img.shields.io/badge/Development-In%20Progress-2563EB?style=flat-square)
![Frontend](https://img.shields.io/badge/Frontend-React-61DAFB?style=flat-square&logo=react&logoColor=black)
![Backend](https://img.shields.io/badge/Backend-Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Database](https://img.shields.io/badge/Database-MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)

</div>

---

## Overview

BREWLY is a cafe discovery application designed to simplify how users find and explore cafes across different locations.

The platform combines location-based search, Google Places integration and interactive maps to provide a unified cafe discovery experience. Users can explore nearby cafes, search for places in other cities, examine available cafe information and maintain a personalised collection of favourite locations.

The application is being developed with a modular backend architecture, a responsive frontend and MongoDB for application-specific data management.

## Problem Statement

Discovering suitable cafes, particularly in unfamiliar locations, often requires users to navigate multiple platforms to access location information, ratings, photographs and directions.

BREWLY addresses this fragmentation by bringing essential cafe discovery functionality into a single application.

## Core Capabilities

| Module | Functionality |
|---|---|
| Location Services | Current-location detection and manual location selection |
| Cafe Discovery | Location-based cafe search using Google Places |
| Search | Search by city, locality and cafe name |
| Map Integration | Interactive map with cafe locations |
| Cafe Information | Available ratings, photographs, addresses and other place details |
| Search Management | Filtering and sorting of discovery results |
| User Authentication | Account registration and secure login |
| Favourites | Save and manage preferred cafe references |
| User Profile | Manage account information |
| Recently Viewed | Maintain a history of explored places |

## Technology Stack

The application uses a JavaScript-based full-stack architecture.

| Layer | Technology | Responsibility |
|---|---|---|
| Frontend | React.js | User interface |
| Build Tool | Vite | Development and production builds |
| Styling | Tailwind CSS | Interface styling |
| Animations | Motion | UI animations |
| Runtime | Node.js | Server-side execution |
| Backend Framework | Express.js | REST API development |
| Database | MongoDB | Application data persistence |
| ODM | Mongoose | Database modelling |
| Authentication | JWT | Authentication and authorisation |
| Password Security | bcryptjs | Password hashing |
| External Data | Google Places API (New) | Cafe discovery |
| Maps | Google Maps JavaScript API | Map visualisation |
| API Testing | Postman | Endpoint validation |
| Version Control | Git and GitHub | Source code management |

## System Architecture

BREWLY follows a client-server architecture with an external location-services integration.

```mermaid
flowchart TB
    U[User] --> FE[React Frontend]

    FE --> API[Express REST API]

    API --> AUTH[Authentication Module]
    API --> DISC[Discovery Module]
    API --> USER[User Management Module]

    AUTH --> DB[(MongoDB)]
    USER --> DB

    DISC --> GP[Google Places API]
    FE --> MAP[Google Maps Platform]
```

### Architecture Components

**Frontend Layer**

Responsible for user interactions, location selection, cafe discovery, search filters and map visualisation.

**Backend Layer**

Responsible for request handling, business logic, authentication, validation and external API communication.

**Database Layer**

Stores application-owned information such as user accounts, favourite references, recently viewed references and user-generated content where supported.

**External Services**

Google Places API provides cafe discovery information, while Google Maps Platform supports map-related functionality.

## Data Management Strategy

BREWLY uses Google Places API as its primary source for cafe discovery.

MongoDB is reserved for application-specific information.

Planned database collections:

| Collection | Purpose |
|---|---|
| Users | User accounts and profile information |
| Favourites | References to users' saved places |
| Reviews | User-generated reviews, if enabled |
| RecentlyViewed | References to recently explored places |

Google Places data will be accessed and handled according to the applicable Google Maps Platform terms, attribution requirements and data-storage restrictions.

## Project Structure

The repository will maintain a separation between frontend and backend applications.

```text
Brewly/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── utils/
│   └── server.js
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       └── App.jsx
│
├── .gitignore
├── README.md
└── .env.example
```

*The structure represents the planned architecture and will evolve during implementation.*

## Development Roadmap

Development is organised into the following phases to maintain a structured implementation process.

| Phase | Activity | Status |
|:---:|---|:---:|
| 01 | Planning & Requirements | Completed |
| 02 | GitHub Repository Setup | Completed |
| 03 | README & Gitignore | In Progress |
| 04 | Architecture & Database Design | Pending |
| 05 | Backend Development | Pending |
| 06 | API Testing | Pending |
| 07 | Frontend Development | Pending |
| 08 | Frontend-Backend Integration | Pending |
| 09 | Complete Application Testing | Pending |
| 10 | Security & Optimisation | Pending |
| 11 | Deployment | Pending |
| 12 | Final Documentation & Release | Pending |

## Installation & Setup

The project is currently in its initial development stage.

Detailed installation instructions, environment configuration and execution commands will be documented after the respective application components are implemented.

### Prerequisites

- Node.js
- npm
- MongoDB
- Git
- Google Maps Platform API credentials

### Environment Variables

Application credentials and configuration values will be managed through environment variables.

Sensitive credentials, including API keys, database connection strings and authentication secrets, must not be committed to version control.

## Security Considerations

The application will incorporate the following security practices:

- Password hashing before database storage.
- JWT-based authentication.
- Protected backend routes.
- Input validation and sanitisation.
- Environment-based secret management.
- Restricted Google API keys.
- Appropriate API error handling.
- Secure database access.

## Project Status

**Current Status: Initial Development**

The repository and project requirements have been established. Architecture design and implementation will proceed through the defined development phases.

## Developer

**Gargi Verma**

B.Tech – Computer Science and Engineering

---

<div align="center">

**BREWLY**

Discover. Explore. Sip.

</div>