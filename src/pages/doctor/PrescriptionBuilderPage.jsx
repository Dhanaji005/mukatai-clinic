import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  ChevronDown,
  Eye,
  Plus,
  Printer,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { useHospital } from '../../context/HospitalContext';
import {
  DERMATOLOGY_COMPLAINTS,
  DERMATOLOGY_FINDINGS,
  DERMATOLOGY_INSTRUCTIONS,
} from '../../data/seedData';
import SpeechInputPanel from '../../components/SpeechInputPanel';
import PrescriptionPreviewModal from '../../components/PrescriptionPreviewModal';

const DOSAGE_PRESETS = {
  mr: {
    dosage: [
      'थोड्या प्रमाणात लावावे (Thin layer)',
      '१ बोटाच्या पेराइतके (1 FTU)',
      'प्रभावित जागेवर लावावे',
      'चेहऱ्यावर लावावे',
      'टाळूवर लावावे (Scalp)',
      'पाण्याने धुवावे (Wash)',
      '५ थेंब / 1 ml लावावे',
      '१ गोळी',
      '२ गोळ्या',
      'अर्धी गोळी',
      '५ ml',
      '१० ml',
      '१५ ml',
      '१ चमचा',
    ],
    frequency: [
      'सकाळ-संध्याकाळ (२ वेळा)',
      'रात्री झोपताना १ वेळा (0-0-1)',
      'सकाळी अंघोळीनंतर (1-0-0)',
      'उन्हात जाण्यापूर्वी २० मिनिटे आधी',
      'दर ४ तासांनी लावावे',
      'आठवड्यातून २ वेळा (शॅम्पू)',
      'सकाळ-दुपार-संध्याकाळ (1-1-1)',
      'आठवड्यातून एकदा',
      'गरज पडल्यास (SOS)',
    ],
    timing: [
      'स्वच्छ धुवून कोरडे झाल्यावर लावावे',
      'उन्हात जाण्यापूर्वी लावावे',
      'ओल्या त्वचेवर लावावे',
      'बाह्य वापरासाठी फक्त (External use)',
      'डोळ्यांपासून दूर ठेवावे',
      'जेवणानंतर',
      'जेवणापूर्वी',
      'झोपण्यापूर्वी',
    ],
    duration: [
      '३ दिवस',
      '४ दिवस',
      '५ दिवस',
      '७ दिवस',
      '१० दिवस',
      '१५ दिवस',
      '२१ दिवस',
      '३० दिवस',
      '१ महिना',
    ],
  },
  en: {
    dosage: [
      'Apply thin layer',
      '1 FTU (Fingertip unit)',
      'Apply on affected area',
      'Apply on face',
      'Apply on scalp',
      'Wash affected area',
      'Apply 1 ml / 5 drops',
      '1 Tablet',
      '2 Tablets',
      '1/2 Tablet',
      '5 ml',
      '10 ml',
      '15 ml',
      '1 Tsp',
    ],
    frequency: [
      'Twice daily (Morning & Night)',
      'Once at night (HS)',
      'Once in morning after bath',
      '20 mins before sun exposure',
      'Reapply every 4 hours',
      'Twice a week (Shampoo)',
      'Thrice daily (1-1-1)',
      'Once a week',
      'As needed (SOS)',
    ],
    timing: [
      'Apply on clean dry skin',
      'Apply before sun exposure',
      'Apply on damp skin',
      'For external use only',
      'Avoid contact with eyes',
      'After Food',
      'Before Food',
      'At Bedtime',
    ],
    duration: [
      '3 Days',
      '4 Days',
      '5 Days',
      '7 Days',
      '10 Days',
      '15 Days',
      '21 Days',
      '30 Days',
      '1 Month',
    ],
  },
};

const getDefaultMedItem = (lang = 'mr') => {
  const preset = DOSAGE_PRESETS[lang] || DOSAGE_PRESETS.mr;
  return {
    medicineName: '',
    dosage: lang === 'en' ? 'Apply thin layer' : 'थोड्या प्रमाणात लावावे (Thin layer)',
    frequency: preset.frequency[0],
    timing: preset.timing[0],
    duration: lang === 'en' ? '15 Days' : '१५ दिवस',
  };
};

export default function PrescriptionBuilderPage() {
  const location = useLocation();
  const {
    auth,
    patients,
    waitingList,
    medicines,
    prescriptions,
    confirmPrescription,
  } = useHospital();

  const initialContinueRx = location.state?.continueRx || null;

  const initialPatientId =
    initialContinueRx?.patientId ||
    location.state?.patientId ||
    waitingList.find((w) => w.status === 'Waiting')?.patientId ||
    patients[0]?.id ||
    '';

  const [selectedPatientId, setSelectedPatientId] = useState(initialPatientId);
  const [waitingId, setWaitingId] = useState(location.state?.waitingId || '');
  const [continuingRxId, setContinuingRxId] = useState(
    initialContinueRx?.id || ''
  );

  const [dosageLang, setDosageLang] = useState('mr');

  // Searchable medicine dropdown state (Medicine names remain in English)
  const [medSearch, setMedSearch] = useState('');
  const [medCategoryFilter, setMedCategoryFilter] = useState('ALL');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [complaintsOpen, setComplaintsOpen] = useState(false);
  const [findingsOpen, setFindingsOpen] = useState(false);
  const [investigationOpen, setInvestigationOpen] = useState(false);
  const [instructionsOpen, setInstructionsOpen] = useState(false);
  const [medForm, setMedForm] = useState(() => getDefaultMedItem('mr'));

  const [rxMedicines, setRxMedicines] = useState(
    () => initialContinueRx?.medicines || []
  );
  const [complaints, setComplaints] = useState(
    () => initialContinueRx?.complaints || []
  );
  const [customComplaint, setCustomComplaint] = useState('');
  const [findings, setFindings] = useState(
    () => initialContinueRx?.findings || []
  );
  const [customFinding, setCustomFinding] = useState('');
  const [instructions, setInstructions] = useState(
    () => initialContinueRx?.instructions || []
  );
  const [customInstruction, setCustomInstruction] = useState('');

  const [investigation, setInvestigation] = useState(
    () => initialContinueRx?.investigation || ''
  );
  const [consultationFees, setConsultationFees] = useState('500');
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmedRx, setConfirmedRx] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (location.state?.continueRx) {
      const rx = location.state.continueRx;
      setSelectedPatientId(rx.patientId);
      setContinuingRxId(rx.id);
      setRxMedicines(rx.medicines || []);
      setComplaints(rx.complaints || []);
      setFindings(rx.findings || []);
      setInstructions(rx.instructions || []);
      setInvestigation(rx.investigation || '');
      setWaitingId(location.state.waitingId || '');
      setConfirmedRx(null);
    } else if (location.state?.patientId) {
      setSelectedPatientId(location.state.patientId);
      setWaitingId(location.state.waitingId || '');
    }
  }, [location.state]);

  const selectedPatient = useMemo(
    () => patients.find((p) => p.id === selectedPatientId) || null,
    [patients, selectedPatientId]
  );

  const latestPatientRx = useMemo(
    () => prescriptions.find((rx) => rx.patientId === selectedPatientId) || null,
    [prescriptions, selectedPatientId]
  );

  const handleLoadContinueRx = (rx) => {
    if (!rx) return;
    setContinuingRxId(rx.id);
    setRxMedicines(rx.medicines || []);
    setComplaints(rx.complaints || []);
    setFindings(rx.findings || []);
    setInstructions(rx.instructions || []);
    setInvestigation(rx.investigation || '');
    setConfirmedRx(null);
  };

  const handleStartNewParchi = () => {
    setContinuingRxId('');
    setRxMedicines([]);
    setComplaints([]);
    setFindings([]);
    setInstructions([]);
    setInvestigation('');
    setConfirmedRx(null);
  };

  const handleSwitchDosageLang = (nextLang) => {
    setDosageLang(nextLang);
    setMedForm((prev) => ({
      ...getDefaultMedItem(nextLang),
      medicineName: prev.medicineName,
    }));
  };

  const toggleListItem = (list, setList, value) => {
    setList((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const addCustomListItem = (value, setValue, list, setList) => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!list.includes(trimmed)) {
      setList((prev) => [...prev, trimmed]);
    }
    setValue('');
  };

  const medCategories = useMemo(() => {
    const set = new Set();
    medicines.forEach((m) => {
      if (m.category) set.add(m.category);
    });
    return ['ALL', ...Array.from(set)];
  }, [medicines]);

  const filteredMedicines = useMemo(() => {
    const q = medSearch.trim().toLowerCase();
    const normalizedQ = q === 'suncream' ? 'sunscreen' : q;
    return medicines.filter((m) => {
      if (medCategoryFilter !== 'ALL' && (m.category || '') !== medCategoryFilter) {
        return false;
      }
      if (!normalizedQ) return true;
      return (
        m.name.toLowerCase().includes(normalizedQ) ||
        (m.category || '').toLowerCase().includes(normalizedQ) ||
        (m.company || '').toLowerCase().includes(normalizedQ) ||
        (m.strength || '').toLowerCase().includes(normalizedQ) ||
        (m.form || '').toLowerCase().includes(normalizedQ)
      );
    });
  }, [medicines, medSearch, medCategoryFilter]);

  const handlePickMedicine = (med) => {
    const meta = [med.strength, med.form].filter(Boolean).join(' ');
    const label = meta ? `${med.name} (${meta})` : med.name;
    const isMr = dosageLang === 'mr';
    const formLower = (med.form || '').toLowerCase();
    const catLower = (med.category || '').toLowerCase();

    let smartDosage = medForm.dosage;
    let smartFrequency = medForm.frequency;
    let smartTiming = medForm.timing;

    if (catLower === 'sunscreen' || formLower === 'sunscreen') {
      smartDosage = isMr ? 'चेहऱ्यावर लावावे' : 'Apply on face';
      smartFrequency = isMr
        ? 'उन्हात जाण्यापूर्वी २० मिनिटे आधी'
        : '20 mins before sun exposure';
      smartTiming = isMr
        ? 'उन्हात जाण्यापूर्वी लावावे'
        : 'Apply before sun exposure';
    } else if (formLower === 'face wash' || catLower === 'face wash') {
      smartDosage = isMr ? 'पाण्याने धुवावे (Wash)' : 'Wash affected area';
      smartFrequency = isMr
        ? 'सकाळ-संध्याकाळ (२ वेळा)'
        : 'Twice daily (Morning & Night)';
      smartTiming = isMr
        ? 'बाह्य वापरासाठी फक्त (External use)'
        : 'For external use only';
    } else if (
      ['cream', 'gel', 'ointment', 'lotion', 'spray'].includes(formLower)
    ) {
      smartDosage = isMr
        ? 'थोड्या प्रमाणात लावावे (Thin layer)'
        : 'Apply thin layer';
      smartFrequency = isMr
        ? 'रात्री झोपताना १ वेळा (0-0-1)'
        : 'Once at night (HS)';
      smartTiming = isMr
        ? 'स्वच्छ धुवून कोरडे झाल्यावर लावावे'
        : 'Apply on clean dry skin';
    } else if (formLower === 'tablet' || formLower === 'capsule') {
      smartDosage = isMr ? '१ गोळी' : '1 Tablet';
      smartFrequency = isMr
        ? 'सकाळ-संध्याकाळ (२ वेळा)'
        : 'Twice daily (Morning & Night)';
      smartTiming = isMr ? 'जेवणानंतर' : 'After Food';
    }

    setMedForm((prev) => ({
      ...prev,
      medicineName: label,
      dosage: smartDosage,
      frequency: smartFrequency,
      timing: smartTiming,
    }));
    setMedSearch(label);
    setDropdownOpen(false);
  };

  const handleApplyParsedFields = (parsed) => {
    setMedForm((prev) => ({
      ...prev,
      dosage: parsed.dosage || prev.dosage,
      frequency: parsed.frequency || prev.frequency,
      timing: parsed.timing || prev.timing,
      duration: parsed.duration || prev.duration,
    }));
    if (parsed.consultationFees) {
      setConsultationFees(parsed.consultationFees);
    }
  };

  const handleAddMedicineToRx = (e) => {
    e.preventDefault();
    setFormError('');
    if (!medForm.medicineName.trim()) {
      setFormError('Please select or enter a medicine name.');
      return;
    }
    setRxMedicines((prev) => [
      ...prev,
      {
        ...medForm,
        medicineName: medForm.medicineName.trim(),
      },
    ]);
    setMedForm(getDefaultMedItem(dosageLang));
    setMedSearch('');
  };

  const handleRemoveMedicine = (index) => {
    setRxMedicines((prev) => prev.filter((_, i) => i !== index));
  };

  const effectiveMedicines = useMemo(() => {
    if (rxMedicines.length > 0) return rxMedicines;
    if (medForm.medicineName.trim()) {
      return [
        {
          ...medForm,
          medicineName: medForm.medicineName.trim(),
        },
      ];
    }
    return [];
  }, [rxMedicines, medForm]);

  const draftPrescription = useMemo(() => {
    if (!selectedPatient) return null;
    return {
      id: continuingRxId || undefined,
      patientId: selectedPatient.id,
      patientName: selectedPatient.fullName,
      age: selectedPatient.age,
      sex: selectedPatient.sex,
      mobile: selectedPatient.mobile,
      doctorName: auth?.name || 'Dr. Prachi Deokar',
      date: new Date().toISOString().split('T')[0],
      medicines: effectiveMedicines,
      complaints,
      findings,
      instructions,
      investigation,
      consultationFees: Number(consultationFees) || 0,
    };
  }, [
    continuingRxId,
    selectedPatient,
    auth,
    effectiveMedicines,
    complaints,
    findings,
    instructions,
    investigation,
    consultationFees,
  ]);

  const validateBeforeSave = () => {
    setFormError('');
    if (!selectedPatient) {
      setFormError('Please select a patient first.');
      return false;
    }
    if (effectiveMedicines.length === 0) {
      setFormError('Please add at least one medicine to the prescription.');
      return false;
    }
    return true;
  };

  const handleOpenPreview = () => {
    if (!validateBeforeSave()) return;
    setPreviewOpen(true);
  };

  const handleConfirmPrescription = () => {
    if (!validateBeforeSave()) return null;
    const saved = confirmPrescription({
      patient: selectedPatient,
      waitingId,
      medicines: effectiveMedicines,
      investigation,
      consultationFees,
      complaints,
      findings,
      instructions,
      continuingRxId,
    });
    setPreviewOpen(false);
    setConfirmedRx(saved);
    setContinuingRxId('');
    setRxMedicines([]);
    setMedForm(getDefaultMedItem(dosageLang));
    setMedSearch('');
    setComplaints([]);
    setFindings([]);
    setInstructions([]);
    setInvestigation('');
    setWaitingId('');
    return saved;
  };

  const handleSaveAndPrint = () => {
    if (!validateBeforeSave()) return;
    if (!previewOpen) {
      setPreviewOpen(true);
      setTimeout(() => {
        window.print();
        handleConfirmPrescription();
      }, 200);
      return;
    }
    window.print();
    handleConfirmPrescription();
  };

  const currentPresets = DOSAGE_PRESETS[dosageLang] || DOSAGE_PRESETS.mr;
  const dosageOptions = currentPresets.dosage;
  const frequencyOptions = currentPresets.frequency;
  const timingOptions = currentPresets.timing;
  const durationOptions = currentPresets.duration;

  const investigationOptions = [
    'CBC',
    'Blood Sugar (Fasting)',
    'Blood Sugar (PP)',
    'HbA1c',
    'Lipid Profile',
    'Thyroid Panel (TSH)',
    'LFT',
    'KFT',
    'Urine Routine',
    'X-Ray Chest',
    'ECG',
    'USG Abdomen',
    'Dengue NS1 / IgM',
    'Malaria Antigen',
    'CRP',
    'Widal Test',
  ];

  const selectedInvestigations = useMemo(
    () =>
      investigation
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [investigation]
  );

  const toggleInvestigationOption = (testName) => {
    const exists = selectedInvestigations.includes(testName);
    const next = exists
      ? selectedInvestigations.filter((item) => item !== testName)
      : [...selectedInvestigations, testName];
    setInvestigation(next.join(', '));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Prescription Builder
          </h2>
        </div>

        <Link
          to="/doctor/waiting-list"
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Back to Waiting List
        </Link>
      </div>

      {confirmedRx && (
        <div
          role="status"
          className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold">
                Prescription {confirmedRx.id} Confirmed &amp; Saved!
              </p>
              <p className="text-xs text-emerald-800">
                Sent to Reception for ₹{confirmedRx.consultationFees} payment
                collection.
              </p>
            </div>
          </div>
          <Link
            to="/doctor/prescriptions"
            className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            View Records
          </Link>
        </div>
      )}

      {/* Patient Selection Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-center">
          <div>
            <label
              htmlFor="rx-patient-select"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Select Patient *
            </label>
            <select
              id="rx-patient-select"
              value={selectedPatientId}
              onChange={(e) => {
                setSelectedPatientId(e.target.value);
                const w = waitingList.find(
                  (item) =>
                    item.patientId === e.target.value &&
                    item.status === 'Waiting'
                );
                setWaitingId(w?.id || '');
                setConfirmedRx(null);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm"
            >
              <option value="">-- Choose a patient --</option>
              {patients.map((p) => {
                const isWaiting = waitingList.some(
                  (w) => w.patientId === p.id && w.status === 'Waiting'
                );
                return (
                  <option key={p.id} value={p.id}>
                    {p.fullName} ({p.id}) {isWaiting ? '— [Waiting]' : ''}
                  </option>
                );
              })}
            </select>
          </div>

          {selectedPatient && (
            <div className="flex items-center gap-3 rounded-lg border border-blue-100 bg-blue-50/70 p-3.5 text-sm">
              <UserCheck
                className="h-5 w-5 shrink-0 text-blue-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-bold text-slate-900">
                  {selectedPatient.fullName}{' '}
                  <span className="font-mono text-xs text-blue-700">
                    ({selectedPatient.id})
                  </span>
                </p>
                <p className="text-xs text-slate-600">
                  {selectedPatient.age} yrs • {selectedPatient.sex} • Ph:{' '}
                  {selectedPatient.mobile} • {selectedPatient.category}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Continue Existing Parchi Banner */}
        {continuingRxId ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-900">
            <div>
              <span className="font-bold">
                Continuing Parchi {continuingRxId}
              </span>{' '}
              — New medicines you add will be appended to this same parchi.
              {rxMedicines.length >= 10 && (
                <span className="ml-2 font-semibold text-amber-700">
                  (Space nearly full: {rxMedicines.length} medicines)
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={handleStartNewParchi}
              className="rounded-md border border-indigo-300 bg-white px-3 py-1 font-semibold text-indigo-700 hover:bg-indigo-100"
            >
              Start New Parchi (Space Full)
            </button>
          </div>
        ) : (
          latestPatientRx && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-700">
              <span>
                Previous Parchi found:{' '}
                <strong className="font-mono">{latestPatientRx.id}</strong> (
                {latestPatientRx.date} • {latestPatientRx.medicines.length}{' '}
                medicines)
              </span>
              <button
                type="button"
                onClick={() => handleLoadContinueRx(latestPatientRx)}
                className="rounded-md bg-indigo-600 px-3 py-1 font-semibold text-white hover:bg-indigo-700"
              >
                Continue Previous Parchi
              </button>
            </div>
          )
        )}
      </section>

      {/* Complaints / O/E & Skin/Nail Findings (Dropdowns on Tap) */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Complaints / O/E */}
        <div className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Complaints / O/E ({complaints.length} selected)
            </h3>
            {complaints.length > 0 && (
              <button
                type="button"
                onClick={() => setComplaints([])}
                className="text-xs font-medium text-slate-500 hover:text-red-600"
              >
                Clear
              </button>
            )}
          </div>

          {complaints.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {complaints.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() =>
                      toggleListItem(complaints, setComplaints, item)
                    }
                    aria-label={`Remove ${item}`}
                    className="rounded-full p-0.5 hover:bg-blue-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setComplaintsOpen((o) => !o)}
              className="flex flex-1 items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <span>Tap to select Complaints / O/E...</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform ${
                  complaintsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {complaintsOpen && (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-sm">
              <div className="mb-2.5 flex gap-2">
                <input
                  type="text"
                  value={customComplaint}
                  onChange={(e) => setCustomComplaint(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomListItem(
                        customComplaint,
                        setCustomComplaint,
                        complaints,
                        setComplaints
                      );
                    }
                  }}
                  placeholder="Type custom complaint & press Add..."
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    addCustomListItem(
                      customComplaint,
                      setCustomComplaint,
                      complaints,
                      setComplaints
                    )
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setComplaintsOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Done
                </button>
              </div>
              <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {DERMATOLOGY_COMPLAINTS.map((item) => {
                  const active = complaints.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        toggleListItem(complaints, setComplaints, item)
                      }
                      className={`rounded-md border px-2 py-1 text-left text-xs transition-colors ${
                        active
                          ? 'border-blue-600 bg-blue-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                    >
                      {active ? `✓ ${item}` : `+ ${item}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* O/E Findings (Skin / Nail / Lesions) */}
        <div className="relative rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              O/E Findings — Skin / Nail / Lesions ({findings.length} selected)
            </h3>
            {findings.length > 0 && (
              <button
                type="button"
                onClick={() => setFindings([])}
                className="text-xs font-medium text-slate-500 hover:text-red-600"
              >
                Clear
              </button>
            )}
          </div>

          {findings.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {findings.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() => toggleListItem(findings, setFindings, item)}
                    aria-label={`Remove ${item}`}
                    className="rounded-full p-0.5 hover:bg-indigo-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setFindingsOpen((o) => !o)}
              className="flex flex-1 items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <span>Tap to select Skin / Nail / Lesion Findings...</span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform ${
                  findingsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>

          {findingsOpen && (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-sm">
              <div className="mb-2.5 flex gap-2">
                <input
                  type="text"
                  value={customFinding}
                  onChange={(e) => setCustomFinding(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomListItem(
                        customFinding,
                        setCustomFinding,
                        findings,
                        setFindings
                      );
                    }
                  }}
                  placeholder="Type custom finding & press Add..."
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    addCustomListItem(
                      customFinding,
                      setCustomFinding,
                      findings,
                      setFindings
                    )
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setFindingsOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Done
                </button>
              </div>
              <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto pr-1">
                {DERMATOLOGY_FINDINGS.map((item) => {
                  const active = findings.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        toggleListItem(findings, setFindings, item)
                      }
                      className={`rounded-md border px-2 py-1 text-left text-xs transition-colors ${
                        active
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                      }`}
                    >
                      {active ? `✓ ${item}` : `+ ${item}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Voice Dictation (English Voice -> English Tablet Name + Marathi Instructions) */}
      <SpeechInputPanel
        medicines={medicines}
        onSelectMatchedMedicine={handlePickMedicine}
        onApplyParsedFields={handleApplyParsedFields}
      />

      {/* Medicine Entry Form */}
      <form
        onSubmit={handleAddMedicineToRx}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Add Medicine to Prescription
          </h3>
          <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleSwitchDosageLang('mr')}
              className={`rounded-md px-3 py-1 transition-colors ${
                dosageLang === 'mr'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              मराठी (Marathi)
            </button>
            <button
              type="button"
              onClick={() => handleSwitchDosageLang('en')}
              className={`rounded-md px-3 py-1 transition-colors ${
                dosageLang === 'en'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              English
            </button>
          </div>
        </div>

        {formError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-medium text-red-700"
          >
            {formError}
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
          {/* Searchable Medicine Dropdown (English) */}
          <div className="relative lg:col-span-2">
            <label
              htmlFor="rx-medicine-search"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              1. Medicine Name *
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="rx-medicine-search"
                type="text"
                value={medSearch}
                onFocus={() => setDropdownOpen(true)}
                onChange={(e) => {
                  setMedSearch(e.target.value);
                  setMedForm((prev) => ({
                    ...prev,
                    medicineName: e.target.value,
                  }));
                  setDropdownOpen(true);
                }}
                placeholder="Search or type medicine..."
                className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm"
              />
            </div>

            {dropdownOpen && (
              <div className="absolute z-20 mt-1 w-full rounded-lg border border-slate-200 bg-white shadow-lg">
                <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50 px-2.5 py-2">
                  {medCategories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setMedCategoryFilter(cat)}
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                        medCategoryFilter === cat
                          ? 'bg-blue-600 text-white'
                          : 'bg-white text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {cat === 'ALL' ? 'All' : cat}
                    </button>
                  ))}
                </div>
                <ul className="max-h-56 overflow-y-auto py-1">
                  {filteredMedicines.length === 0 ? (
                    <li className="px-3 py-2 text-xs text-slate-500">
                      No matching brand found. You can still type and add it.
                    </li>
                  ) : (
                    filteredMedicines.map((med) => (
                      <li key={med.id}>
                        <button
                          type="button"
                          onClick={() => handlePickMedicine(med)}
                          className="flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-blue-50"
                        >
                          <span className="font-medium text-slate-900">
                            {med.name}
                            {med.company ? (
                              <span className="ml-1.5 text-xs font-normal text-slate-500">
                                • {med.company}
                              </span>
                            ) : null}
                          </span>
                          <span className="text-xs text-slate-500">
                            {[med.category, med.strength, med.form]
                              .filter(Boolean)
                              .join(' • ')}
                          </span>
                        </button>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="rx-dosage"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              2. Dosage *
            </label>
            <select
              id="rx-dosage"
              required
              value={medForm.dosage}
              onChange={(e) =>
                setMedForm({ ...medForm, dosage: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {!dosageOptions.includes(medForm.dosage) && medForm.dosage && (
                <option value={medForm.dosage}>{medForm.dosage}</option>
              )}
              {dosageOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rx-frequency"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              3. Frequency *
            </label>
            <select
              id="rx-frequency"
              required
              value={medForm.frequency}
              onChange={(e) =>
                setMedForm({ ...medForm, frequency: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {!frequencyOptions.includes(medForm.frequency) &&
                medForm.frequency && (
                  <option value={medForm.frequency}>{medForm.frequency}</option>
                )}
              {frequencyOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rx-timing"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              4. Timing *
            </label>
            <select
              id="rx-timing"
              value={medForm.timing}
              onChange={(e) =>
                setMedForm({ ...medForm, timing: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {timingOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="rx-duration"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              5. Duration *
            </label>
            <select
              id="rx-duration"
              required
              value={medForm.duration}
              onChange={(e) =>
                setMedForm({ ...medForm, duration: e.target.value })
              }
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              {!durationOptions.includes(medForm.duration) &&
                medForm.duration && (
                  <option value={medForm.duration}>{medForm.duration}</option>
                )}
              {durationOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end lg:col-span-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Medicine to Rx
            </button>
          </div>
        </div>
      </form>

      {/* Added Medicines List */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          Current Prescription Medicines ({rxMedicines.length})
        </h3>

        {rxMedicines.length === 0 ? (
          <p className="rounded-lg border border-dashed border-slate-200 py-6 text-center text-sm text-slate-500">
            No medicines added yet.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-3 py-2.5">Medicine</th>
                  <th className="px-3 py-2.5">Dosage</th>
                  <th className="px-3 py-2.5">Frequency</th>
                  <th className="px-3 py-2.5">Timing</th>
                  <th className="px-3 py-2.5">Duration</th>
                  <th className="px-3 py-2.5 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {rxMedicines.map((item, idx) => (
                  <tr key={`${item.medicineName}-${idx}`}>
                    <td className="px-3 py-2.5 font-semibold text-slate-900">
                      {item.medicineName}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.dosage}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.frequency}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.timing}
                    </td>
                    <td className="px-3 py-2.5 text-slate-700">
                      {item.duration}
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => handleRemoveMedicine(idx)}
                        aria-label={`Remove ${item.medicineName}`}
                        className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Investigation & Consultation Fees */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-3">
          <div className="relative sm:col-span-2">
            <label
              htmlFor="rx-investigation"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              6. Investigation / Lab Tests (Tap to select or type)
            </label>
            <div className="flex gap-2">
              <input
                id="rx-investigation"
                type="text"
                value={investigation}
                onFocus={() => setInvestigationOpen(true)}
                onChange={(e) => setInvestigation(e.target.value)}
                placeholder="Tap to select tests or type e.g. CBC, Blood Sugar..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={() => setInvestigationOpen((o) => !o)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                aria-label="Toggle lab test options"
              >
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${
                    investigationOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
            </div>
            {investigationOpen && (
              <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-600">
                    Select Lab Tests
                  </span>
                  <button
                    type="button"
                    onClick={() => setInvestigationOpen(false)}
                    className="rounded border border-slate-300 bg-white px-2 py-0.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Done
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {investigationOptions.map((test) => {
                    const active = selectedInvestigations.includes(test);
                    return (
                      <button
                        key={test}
                        type="button"
                        onClick={() => toggleInvestigationOption(test)}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                          active
                            ? 'border-blue-600 bg-blue-600 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50'
                        }`}
                      >
                        {active ? `✓ ${test}` : `+ ${test}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div>
            <label
              htmlFor="rx-fees"
              className="mb-1 block text-xs font-semibold text-slate-700"
            >
              7. Consultation Fees (₹) *
            </label>
            <input
              id="rx-fees"
              type="number"
              min="0"
              required
              value={consultationFees}
              onChange={(e) => setConsultationFees(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Patient Instructions Section (Dropdown on Tap) */}
        <div className="mt-5 border-t border-slate-100 pt-5">
          <div className="mb-2 flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              8. Patient Instructions ({instructions.length} selected)
            </label>
            {instructions.length > 0 && (
              <button
                type="button"
                onClick={() => setInstructions([])}
                className="text-xs font-medium text-slate-500 hover:text-red-600"
              >
                Clear
              </button>
            )}
          </div>

          {instructions.length > 0 && (
            <div className="mb-2.5 flex flex-wrap gap-1.5">
              {instructions.map((inst) => (
                <span
                  key={inst}
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800"
                >
                  {inst}
                  <button
                    type="button"
                    onClick={() =>
                      toggleListItem(instructions, setInstructions, inst)
                    }
                    aria-label={`Remove ${inst}`}
                    className="rounded-full p-0.5 hover:bg-emerald-200"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setInstructionsOpen((o) => !o)}
            className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <span>Tap to select Patient Instructions (सूचना)...</span>
            <ChevronDown
              className={`h-4 w-4 text-slate-400 transition-transform ${
                instructionsOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {instructionsOpen && (
            <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 shadow-sm">
              <div className="mb-2.5 flex gap-2">
                <input
                  type="text"
                  value={customInstruction}
                  onChange={(e) => setCustomInstruction(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCustomListItem(
                        customInstruction,
                        setCustomInstruction,
                        instructions,
                        setInstructions
                      );
                    }
                  }}
                  placeholder="Type custom instruction & press Add..."
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() =>
                    addCustomListItem(
                      customInstruction,
                      setCustomInstruction,
                      instructions,
                      setInstructions
                    )
                  }
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setInstructionsOpen(false)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                >
                  Done
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {DERMATOLOGY_INSTRUCTIONS.map((inst) => {
                  const active = instructions.includes(inst);
                  return (
                    <button
                      key={inst}
                      type="button"
                      onClick={() =>
                        toggleListItem(instructions, setInstructions, inst)
                      }
                      className={`rounded-md border px-2.5 py-1 text-left text-xs transition-colors ${
                        active
                          ? 'border-emerald-600 bg-emerald-600 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
                      }`}
                    >
                      {active ? `✓ ${inst}` : `+ ${inst}`}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={handleOpenPreview}
            className="inline-flex items-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
          >
            <Eye className="h-4 w-4" aria-hidden="true" />
            Preview Prescription
          </button>

          <button
            type="button"
            onClick={handleConfirmPrescription}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            Confirm Prescription
          </button>

          <button
            type="button"
            onClick={handleSaveAndPrint}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-blue-700"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Save &amp; Print
          </button>
        </div>
      </section>

      <PrescriptionPreviewModal
        open={previewOpen}
        prescription={draftPrescription}
        onConfirm={handleConfirmPrescription}
        onSaveAndPrint={handleSaveAndPrint}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
