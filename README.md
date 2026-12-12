# Muktai Hospital Management System — Frontend Demo

A frontend-only Hospital Management System demonstration built for **GrowTech** using React, Vite, Tailwind CSS, React Router, Lucide Icons, and browser `localStorage`.

> **Disclaimer:** This is a frontend-only demonstration using dummy data and `localStorage`. It has no backend, database, or real payment gateway and is **not** intended for production clinical or medical use.

---

## Demo Login Credentials

| Role | Username | Password |
| :--- | :--- | :--- |
| **Reception** | `reception` | `demo123` |
| **Doctor** | `doctor` | `demo123` |

---

## Features Implemented

### 1. Reception Dashboard
- **Overview**: Live KPIs for Total Patients, Today's Patients, Waiting Patients, Completed Consultations, and Today's Collection.
- **New Patient Registration**: Generates a Patient ID (`MH-YYYY-XXXX`), saves to `localStorage`, and automatically adds the patient to the Doctor's Waiting List with a Token Number.
- **Patient List, OPD Patients & Regular Patients**: Search, edit, delete (with confirmation dialog), and re-queue returning patients.
- **Waiting List**: Searchable and filterable queue (`Waiting` / `Completed`) synced with the Doctor Dashboard.
- **Payments**: Demo consultation billing with Cash / UPI / Card modes, Paid / Pending status, and date tracking.
- **Prescription Records**: View and print prescriptions confirmed by the Doctor.

### 2. Doctor Dashboard
- **Dashboard Overview**: Queue summary and quick-launch consultation cards.
- **Live Waiting List**: Click or double-click any waiting patient to open the Prescription Builder.
- **Patient History**: Review past prescriptions per patient or start a new consultation.
- **Prescription Builder**:
  - Searchable medicine dropdown from the Medicine Management database.
  - Multiple medicines per prescription with Dosage, Frequency, Timing (`Before Food` / `After Food` / `With Food`), Duration, Investigation, and Consultation Fees.
- **Speech-to-Text Demo (Web Speech API)**:
  - Uses browser `SpeechRecognition` / `webkitSpeechRecognition` where supported (with a clear fallback notice + manual text entry when unsupported).
  - Matches spoken/edited text against the medicine database for **doctor review and explicit approval** (never auto-confirming).
- **Medicine Management**: Add, edit, delete (with confirmation), and search medicines (Name, Strength, Form: Tablet / Capsule / Syrup / Injection).
- **Prescription Preview & Print**: A4-ready layout with Hospital Name & Logo placeholder, Doctor & Patient details, `Continue / Confirm Prescription`, and `Print Prescription` (`window.print()`).

---

## Installation & Running Locally

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Start the development server**
   ```bash
   npm run dev
   ```

3. **Build for production verification**
   ```bash
   npm run build
   ```

4. Open the local URL shown in your terminal (typically `http://localhost:5173`).
