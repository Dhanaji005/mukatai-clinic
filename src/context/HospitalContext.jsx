import { createContext, useContext, useEffect, useState } from 'react';
import {
  DEMO_CREDENTIALS,
  INITIAL_INVESTIGATIONS,
  INITIAL_IPD_PATIENTS,
  INITIAL_MEDICINES,
  INITIAL_PATIENTS,
  INITIAL_PAYMENTS,
  INITIAL_PRESCRIPTIONS,
  INITIAL_WAITING_LIST,
} from '../data/seedData';

const STORAGE_KEYS = {
  AUTH: 'muktai_hms_auth',
  PATIENTS: 'muktai_hms_patients',
  WAITING_LIST: 'muktai_hms_waiting_list',
  MEDICINES: 'muktai_hms_medicines',
  PRESCRIPTIONS: 'muktai_hms_prescriptions',
  PAYMENTS: 'muktai_hms_payments',
  INVESTIGATIONS: 'muktai_hms_investigations',
  IPD_PATIENTS: 'muktai_hms_ipd_patients',
  PATIENT_PHOTOS: 'muktai_hms_patient_photos',
};

function normalizePatientCategory(category) {
  if (category === 'Old Patient' || category === 'Follow-up' || category === 'IPD') {
    return 'Old Patient';
  }
  return 'New Patient';
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

const formatTimeNow = () =>
  new Date().toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

const todayISO = () => new Date().toISOString().split('T')[0];

const HospitalContext = createContext(null);

export function HospitalProvider({ children }) {
  const [auth, setAuth] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.AUTH);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [patients, setPatients] = useState(() =>
    readStorage(STORAGE_KEYS.PATIENTS, INITIAL_PATIENTS).map((p) => ({
      ...p,
      category: normalizePatientCategory(p.category),
    }))
  );
  const [waitingList, setWaitingList] = useState(() =>
    readStorage(STORAGE_KEYS.WAITING_LIST, INITIAL_WAITING_LIST).map((w) => ({
      ...w,
      category: normalizePatientCategory(w.category),
    }))
  );
const LEGACY_MEDICINE_IDS = new Set([
  'med-1',
  'med-2',
  'med-3',
  'med-4',
  'med-5',
  'med-6',
  'med-7',
  'med-8',
  'med-9',
  'med-10',
  'med-11',
  'med-12',
  'med-13',
  'med-14',
]);

  const [medicines, setMedicines] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.MEDICINES, INITIAL_MEDICINES).filter(
      (m) => !LEGACY_MEDICINE_IDS.has(m.id)
    );
    const byId = new Set(stored.map((m) => m.id));
    const missing = INITIAL_MEDICINES.filter((m) => !byId.has(m.id));
    const normalized = stored.map((m) => ({
      ...m,
      category: m.category || 'General',
      company: m.company || '',
    }));
    return missing.length > 0 ? [...normalized, ...missing] : normalized;
  });
  const [prescriptions, setPrescriptions] = useState(() =>
    readStorage(STORAGE_KEYS.PRESCRIPTIONS, INITIAL_PRESCRIPTIONS)
  );
  const [payments, setPayments] = useState(() =>
    readStorage(STORAGE_KEYS.PAYMENTS, INITIAL_PAYMENTS)
  );
  const [investigations, setInvestigations] = useState(() =>
    readStorage(STORAGE_KEYS.INVESTIGATIONS, INITIAL_INVESTIGATIONS)
  );
  const [ipdPatients, setIpdPatients] = useState(() =>
    readStorage(STORAGE_KEYS.IPD_PATIENTS, INITIAL_IPD_PATIENTS)
  );
  const [patientPhotos, setPatientPhotos] = useState(() =>
    readStorage(STORAGE_KEYS.PATIENT_PHOTOS, {})
  );

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PATIENTS, patients);
  }, [patients]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.WAITING_LIST, waitingList);
  }, [waitingList]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.MEDICINES, medicines);
  }, [medicines]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PRESCRIPTIONS, prescriptions);
  }, [prescriptions]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PAYMENTS, payments);
  }, [payments]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.INVESTIGATIONS, investigations);
  }, [investigations]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.IPD_PATIENTS, ipdPatients);
  }, [ipdPatients]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PATIENT_PHOTOS, patientPhotos);
  }, [patientPhotos]);

  // Cross-tab sync so Reception & Doctor dashboards stay in sync across browser tabs
  useEffect(() => {
    const handleStorage = (e) => {
      if (!e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue);
        if (e.key === STORAGE_KEYS.PATIENTS) setPatients(parsed);
        if (e.key === STORAGE_KEYS.WAITING_LIST) setWaitingList(parsed);
        if (e.key === STORAGE_KEYS.MEDICINES) setMedicines(parsed);
        if (e.key === STORAGE_KEYS.PRESCRIPTIONS) setPrescriptions(parsed);
        if (e.key === STORAGE_KEYS.PAYMENTS) setPayments(parsed);
        if (e.key === STORAGE_KEYS.INVESTIGATIONS) setInvestigations(parsed);
        if (e.key === STORAGE_KEYS.IPD_PATIENTS) setIpdPatients(parsed);
        if (e.key === STORAGE_KEYS.PATIENT_PHOTOS) setPatientPhotos(parsed);
        if (e.key === STORAGE_KEYS.AUTH) setAuth(parsed);
      } catch {
        // Ignore malformed JSON
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = (role, username, password) => {
    const cred = DEMO_CREDENTIALS[role];
    if (
      cred &&
      username.trim().toLowerCase() === cred.username &&
      password === cred.password
    ) {
      const userObj = {
        role: cred.role,
        name: cred.name,
        title: cred.title,
        username: cred.username,
      };
      setAuth(userObj);
      writeStorage(STORAGE_KEYS.AUTH, userObj);
      return { ok: true, user: userObj };
    }
    return {
      ok: false,
      error: 'Invalid demo credentials. Check the credentials box below.',
    };
  };

  const logout = () => {
    setAuth(null);
    localStorage.removeItem(STORAGE_KEYS.AUTH);
  };

  const registerPatient = (data) => {
    const nextNum = 1001 + patients.length + Math.floor(Math.random() * 10);
    const id = `MH-${new Date().getFullYear()}-${nextNum}`;
    const fullName = [data.firstName, data.middleName, data.surname]
      .filter(Boolean)
      .join(' ')
      .trim();
    const regDate = todayISO();
    const regTime = formatTimeNow();

    const newPatient = {
      id,
      surname: data.surname.trim(),
      firstName: data.firstName.trim(),
      middleName: (data.middleName || '').trim(),
      fullName,
      address: data.address.trim(),
      mobile: data.mobile.trim(),
      age: Number(data.age),
      sex: data.sex,
      category: data.category || 'OPD',
      registeredDate: regDate,
      registeredTime: regTime,
    };

    const nextTokenNum = waitingList.length + 1;
    const tokenNumber = `T-${String(nextTokenNum).padStart(2, '0')}`;
    const newWaitingEntry = {
      id: `wait-${Date.now()}`,
      tokenNumber,
      patientId: id,
      patientName: fullName,
      age: Number(data.age),
      sex: data.sex,
      category: newPatient.category,
      registrationTime: regTime,
      date: regDate,
      status: 'Waiting',
    };

    setPatients((prev) => [newPatient, ...prev]);
    setWaitingList((prev) => [...prev, newWaitingEntry]);

    return { patient: newPatient, waitingEntry: newWaitingEntry };
  };

  const updatePatient = (id, updates) => {
    const fullName = [
      updates.firstName,
      updates.middleName,
      updates.surname,
    ]
      .filter(Boolean)
      .join(' ')
      .trim();

    setPatients((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              ...updates,
              age: Number(updates.age ?? p.age),
              fullName: fullName || p.fullName,
            }
          : p
      )
    );
    setWaitingList((prev) =>
      prev.map((w) =>
        w.patientId === id
          ? {
              ...w,
              patientName: fullName || w.patientName,
              age: Number(updates.age ?? w.age),
              sex: updates.sex ?? w.sex,
              category: updates.category ?? w.category,
            }
          : w
      )
    );
  };

  const deletePatient = (id) => {
    setPatients((prev) => prev.filter((p) => p.id !== id));
    setWaitingList((prev) => prev.filter((w) => w.patientId !== id));
  };

  const addToWaitingList = (patientId) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return null;

    const existingWaiting = waitingList.find(
      (w) => w.patientId === patientId && w.status === 'Waiting'
    );
    if (existingWaiting) {
      return { alreadyWaiting: true, entry: existingWaiting };
    }

    const tokenNumber = `T-${String(waitingList.length + 1).padStart(2, '0')}`;
    const entry = {
      id: `wait-${Date.now()}`,
      tokenNumber,
      patientId: patient.id,
      patientName: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      category: patient.category,
      registrationTime: formatTimeNow(),
      date: todayISO(),
      status: 'Waiting',
    };
    setWaitingList((prev) => [...prev, entry]);
    return { alreadyWaiting: false, entry };
  };

  const updateWaitingStatus = (waitingId, status) => {
    setWaitingList((prev) =>
      prev.map((w) => (w.id === waitingId ? { ...w, status } : w))
    );
  };

  const removeFromWaitingList = (waitingId) => {
    setWaitingList((prev) => prev.filter((w) => w.id !== waitingId));
  };

  const addMedicine = (med) => {
    const newMed = {
      id: `med-${Date.now()}`,
      name: med.name.trim(),
      strength: (med.strength || '').trim(),
      form: med.form,
      category: (med.category || '').trim() || 'General',
      company: (med.company || '').trim(),
    };
    setMedicines((prev) => [newMed, ...prev]);
    return newMed;
  };

  const updateMedicine = (id, updates) => {
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...updates } : m))
    );
  };

  const deleteMedicine = (id) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  };

  const confirmPrescription = ({
    patient,
    waitingId,
    medicines: rxMedicines,
    investigation,
    consultationFees,
    complaints = [],
    findings = [],
    instructions = [],
    continuingRxId = '',
  }) => {
    const rxDate = todayISO();
    const fees = Number(consultationFees) || 0;
    const existingRx = continuingRxId
      ? prescriptions.find((rx) => rx.id === continuingRxId)
      : null;

    const rxId = existingRx
      ? existingRx.id
      : `RX-${new Date().getFullYear()}-${String(
          prescriptions.length + 1
        ).padStart(3, '0')}`;

    const savedPrescription = existingRx
      ? {
          ...existingRx,
          lastUpdatedDate: rxDate,
          doctorName: auth?.name || existingRx.doctorName || 'Dr. Prachi Deokar',
          investigation: investigation.trim(),
          consultationFees: fees,
          complaints,
          findings,
          instructions,
          medicines: rxMedicines,
        }
      : {
          id: rxId,
          patientId: patient.id,
          patientName: patient.fullName,
          age: patient.age,
          sex: patient.sex,
          mobile: patient.mobile,
          doctorName: auth?.name || 'Dr. Prachi Deokar',
          date: rxDate,
          lastUpdatedDate: rxDate,
          investigation: investigation.trim(),
          consultationFees: fees,
          complaints,
          findings,
          instructions,
          medicines: rxMedicines,
        };

    if (existingRx) {
      setPrescriptions((prev) =>
        prev.map((rx) => (rx.id === rxId ? savedPrescription : rx))
      );
    } else {
      setPrescriptions((prev) => [savedPrescription, ...prev]);
    }

    // Mark waiting list consultation as Completed
    if (waitingId) {
      setWaitingList((prev) =>
        prev.map((w) =>
          w.id === waitingId ? { ...w, status: 'Completed' } : w
        )
      );
    } else {
      setWaitingList((prev) =>
        prev.map((w) =>
          w.patientId === patient.id && w.status === 'Waiting'
            ? { ...w, status: 'Completed' }
            : w
        )
      );
    }

    // Create payment record for Reception
    const newPayment = {
      id: `PAY-${new Date().getFullYear()}-${String(
        payments.length + 1
      ).padStart(3, '0')}`,
      patientId: patient.id,
      patientName: patient.fullName,
      prescriptionId: rxId,
      consultationFees: fees,
      paymentMode: 'Cash',
      status: 'Pending',
      date: rxDate,
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Auto-create separate Investigation order if tests were specified
    if (investigation.trim()) {
      const newInv = {
        id: `INV-${new Date().getFullYear()}-${String(
          investigations.length + 1
        ).padStart(3, '0')}`,
        prescriptionId: rxId,
        patientId: patient.id,
        patientName: patient.fullName,
        age: patient.age,
        sex: patient.sex,
        mobile: patient.mobile,
        doctorName: auth?.name || 'Dr. Prachi Deokar',
        date: rxDate,
        tests: investigation.trim(),
        notes: '',
        status: 'Ordered',
      };
      setInvestigations((prev) => [newInv, ...prev]);
    }

    return savedPrescription;
  };

  const deletePrescription = (id) => {
    setPrescriptions((prev) => prev.filter((rx) => rx.id !== id));
  };

  const addPayment = (payment) => {
    const newPay = {
      id: `PAY-${new Date().getFullYear()}-${String(
        payments.length + 1
      ).padStart(3, '0')}`,
      patientId: payment.patientId || 'WALK-IN',
      patientName: payment.patientName.trim(),
      prescriptionId: payment.prescriptionId || '-',
      consultationFees: Number(payment.consultationFees) || 0,
      paymentMode: payment.paymentMode || 'Cash',
      status: payment.status || 'Paid',
      date: payment.date || todayISO(),
    };
    setPayments((prev) => [newPay, ...prev]);
    return newPay;
  };

  const updatePayment = (id, updates) => {
    setPayments((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deletePayment = (id) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
  };

  const addInvestigation = ({ patient, tests, notes }) => {
    const newInv = {
      id: `INV-${new Date().getFullYear()}-${String(
        investigations.length + 1
      ).padStart(3, '0')}`,
      prescriptionId: '-',
      patientId: patient.id,
      patientName: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      mobile: patient.mobile,
      doctorName: auth?.name || 'Dr. Rajesh Kardile',
      date: todayISO(),
      tests: tests.trim(),
      notes: (notes || '').trim(),
      status: 'Ordered',
    };
    setInvestigations((prev) => [newInv, ...prev]);
    return newInv;
  };

  const updateInvestigation = (id, updates) => {
    setInvestigations((prev) =>
      prev.map((inv) => (inv.id === id ? { ...inv, ...updates } : inv))
    );
  };

  const deleteInvestigation = (id) => {
    setInvestigations((prev) => prev.filter((inv) => inv.id !== id));
  };

  const admitIpdPatient = ({
    patientId,
    ward,
    bedNumber,
    diagnosis,
    attendingDoctor,
    notes,
  }) => {
    const patient = patients.find((p) => p.id === patientId);
    if (!patient) return null;

    const newIpd = {
      id: `IPD-${new Date().getFullYear()}-${String(
        ipdPatients.length + 1
      ).padStart(3, '0')}`,
      patientId: patient.id,
      patientName: patient.fullName,
      age: patient.age,
      sex: patient.sex,
      mobile: patient.mobile,
      ward: ward.trim(),
      bedNumber: bedNumber.trim(),
      admitDate: todayISO(),
      admitTime: formatTimeNow(),
      diagnosis: diagnosis.trim(),
      attendingDoctor: attendingDoctor?.trim() || 'Dr. Rajesh Kardile',
      status: 'Admitted',
      notes: (notes || '').trim(),
      dischargeDate: '',
    };

    setIpdPatients((prev) => [newIpd, ...prev]);
    return newIpd;
  };

  const updateIpdPatient = (id, updates) => {
    setIpdPatients((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const dischargeIpdPatient = (id) => {
    setIpdPatients((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, status: 'Discharged', dischargeDate: todayISO() }
          : item
      )
    );
  };

  const deleteIpdPatient = (id) => {
    setIpdPatients((prev) => prev.filter((item) => item.id !== id));
  };

  const savePatientPhoto = (patientId, slot, dataUrl) => {
    if (!patientId || (slot !== 'before' && slot !== 'after')) return;
    setPatientPhotos((prev) => ({
      ...prev,
      [patientId]: {
        ...(prev[patientId] || {}),
        [slot]: dataUrl,
        updatedAt: todayISO(),
      },
    }));
  };

  const removePatientPhoto = (patientId, slot) => {
    if (!patientId || (slot !== 'before' && slot !== 'after')) return;
    setPatientPhotos((prev) => {
      const current = prev[patientId];
      if (!current) return prev;
      const updated = { ...current };
      delete updated[slot];
      return {
        ...prev,
        [patientId]: updated,
      };
    });
  };

  const resetDemoData = () => {
    setPatients(INITIAL_PATIENTS);
    setWaitingList(INITIAL_WAITING_LIST);
    setMedicines(INITIAL_MEDICINES);
    setPrescriptions(INITIAL_PRESCRIPTIONS);
    setPayments(INITIAL_PAYMENTS);
    setInvestigations(INITIAL_INVESTIGATIONS);
    setIpdPatients(INITIAL_IPD_PATIENTS);
    setPatientPhotos({});
  };

  return (
    <HospitalContext.Provider
      value={{
        auth,
        patients,
        waitingList,
        medicines,
        prescriptions,
        payments,
        investigations,
        ipdPatients,
        patientPhotos,
        login,
        logout,
        registerPatient,
        updatePatient,
        deletePatient,
        addToWaitingList,
        updateWaitingStatus,
        removeFromWaitingList,
        addMedicine,
        updateMedicine,
        deleteMedicine,
        confirmPrescription,
        deletePrescription,
        addPayment,
        updatePayment,
        deletePayment,
        addInvestigation,
        updateInvestigation,
        deleteInvestigation,
        admitIpdPatient,
        updateIpdPatient,
        dischargeIpdPatient,
        deleteIpdPatient,
        savePatientPhoto,
        removePatientPhoto,
        resetDemoData,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
}

export function useHospital() {
  const ctx = useContext(HospitalContext);
  if (!ctx) {
    throw new Error('useHospital must be used inside HospitalProvider');
  }
  return ctx;
}
