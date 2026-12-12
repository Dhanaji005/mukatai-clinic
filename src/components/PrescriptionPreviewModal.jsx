import { useEffect, useId, useRef } from 'react';
import { Building2, CheckCircle2, Printer, X } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

export default function PrescriptionPreviewModal({
  open,
  prescription,
  onConfirm,
  onSaveAndPrint,
  onClose,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const { payments } = useHospital();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && prescription && !dialog.open) {
      dialog.showModal();
    } else if ((!open || !prescription) && dialog.open) {
      dialog.close();
    }
  }, [open, prescription]);

  if (!prescription) return null;

  const linkedPayment = prescription.id
    ? payments.find((p) => p.prescriptionId === prescription.id)
    : null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-full max-w-5xl rounded-xl border border-slate-200 bg-white p-0 text-slate-900 shadow-2xl"
    >
      {/* Modal header (hidden when printing) */}
      <div className="no-print flex items-center justify-between border-b border-slate-200 bg-slate-50 px-6 py-3.5">
        <h1 id={titleId} className="text-base font-semibold text-slate-900">
          Prescription Preview (Parchi)
        </h1>
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200 hover:text-slate-700"
          aria-label="Close preview"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Printable A4 Prescription Sheet (Matches 4th image letterhead) */}
      <div className="print-area max-h-[78vh] overflow-y-auto bg-white p-5 sm:p-6 print:max-h-none print:overflow-visible print:p-3">
        {/* Top Letterhead Header */}
        <div className="grid grid-cols-1 gap-3 border-b-2 border-emerald-700 pb-3 sm:grid-cols-12 sm:items-center">
          <div className="flex items-center gap-3 sm:col-span-6">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border-2 border-emerald-200 bg-emerald-50 text-emerald-700">
              <Building2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div>
              <p className="text-lg font-extrabold leading-tight text-slate-900">
                डॉ. देवकर • मुक्ताई हॉस्पिटल
              </p>
              <p className="text-[11px] font-semibold text-emerald-800">
                बालरोग, त्वचा रोग व लेसर सेंटर
              </p>
            </div>
          </div>

          <div className="border-slate-300 text-[11px] leading-snug sm:col-span-3 sm:border-l sm:pl-3">
            <p className="font-bold text-slate-900">डॉ. प्राची देवकर</p>
            <p className="text-slate-600">B.A.M.S. PGDCC, C.S.N.</p>
            <p className="text-slate-600">Reg. No. I-47510-A</p>
            <p className="text-slate-700">त्वचारोग, सौंदर्य तज्ज्ञ</p>
            <p className="font-semibold text-emerald-800">+91 94218 80227</p>
          </div>

          <div className="border-slate-300 text-[11px] leading-snug sm:col-span-3 sm:border-l sm:pl-3">
            <p className="font-bold text-slate-900">डॉ. अमित देवकर</p>
            <p className="text-slate-600">B.A.M.S. PGD</p>
            <p className="text-slate-600">Reg. No. I-49622-A-1</p>
            <p className="text-slate-700">बालरोग</p>
            <p className="font-semibold text-emerald-800">+91 94204 47152</p>
          </div>
        </div>

        {/* Name & Date Row */}
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-300 pb-2 text-xs">
          <div>
            <span className="font-bold text-slate-700">नाव: </span>
            <span className="font-bold text-slate-900">
              {prescription.patientName}
            </span>
            <span className="ml-2 text-slate-600">
              ({prescription.age} yrs / {prescription.sex} • {prescription.patientId})
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span>
              <strong className="text-slate-700">दि.: </strong>
              <span className="font-semibold text-slate-900">
                {prescription.lastUpdatedDate || prescription.date}
              </span>
            </span>
            {prescription.id && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-blue-700">
                {prescription.id}
              </span>
            )}
          </div>
        </div>

        {/* Full Page 2-Column Layout: Left Clinic Services + Right Rx */}
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-12">
          {/* Left Column — Exact Clinic Services from 4th Image */}
          <aside className="border-slate-300 pr-2 text-[10px] leading-snug text-slate-700 sm:col-span-4 sm:border-r">
            <div className="space-y-2.5">
              <div>
                <p className="font-bold text-blue-800 underline">
                  बालरोग विभाग
                </p>
                <ul className="mt-0.5 space-y-0.5">
                  <li>• ०-१८ वर्षापर्यंत सर्व रुग्णांची तपासणी व उपचार</li>
                  <li>• लसीकरण</li>
                  <li>• कावळ्या निदान व उपचार</li>
                  <li>• (नवजात शिशु विभाग) श्वसन व सर्दीसाठी उपचार</li>
                  <li>• नेब्युलायझर व इनहेलेशन थेरपी</li>
                  <li>• झटका यावर सल्ला</li>
                  <li>• वजन, उंची, बुद्धी, स्वभावदोष उपचार व सल्ला</li>
                </ul>
                <p className="mt-1 font-bold text-blue-800">
                  सुसज्ज आंतररुग्ण विभाग
                </p>
              </div>

              <div>
                <p className="font-bold text-blue-800 underline">त्वचा विभाग</p>
                <ul className="mt-0.5 space-y-1">
                  <li>
                    <strong className="text-slate-900">• Chemical Peeling</strong>
                    <div className="text-slate-600">
                      चेहऱ्यावरील काळे डाग, वांग, इ. उपचार
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">
                      • Dermaroller Dermapen
                    </strong>
                    <div className="text-slate-600">
                      मुरुमांचे व्रण, सुरकुत्या, इ. साठी उपचार
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Hydrafacial</strong>
                    <div className="text-slate-600">
                      स्किन हायड्रेशन आणि ब्लॅक हेड रिमूव्हल
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">
                      • Microdermabrasion / Skin Polishing System
                    </strong>
                    <div className="text-slate-600">
                      निस्तेज त्वचा, सुरकुत्या इ. साठी उपचार
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">
                      • Electro / Radio Surgery
                    </strong>
                    <div className="text-slate-600">
                      मस, चामखिळ, कुरुप, च्हांगा इ. साठी उपचार
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Puva Therapy</strong>
                    <div className="text-slate-600">
                      कोड, सोरियासिस साठी उपचार
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Mesotherapy / PRP</strong>
                    <div className="text-slate-600">
                      केसांच्या सर्व समस्यांसाठी उपचार
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Otoplasty</strong>
                    <div className="text-slate-600">कान शिवणे</div>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Excision Surgery</strong>
                    <div className="text-slate-600">गाठ काढणे</div>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Skin Biopsy</strong>
                    <div className="text-slate-600">
                      जुनाट व निदानविरहित त्वचारोगांसाठी
                    </div>
                  </li>
                </ul>
              </div>

              <div>
                <p className="font-bold text-blue-800 underline">Lasers</p>
                <ul className="mt-0.5 space-y-1">
                  <li>
                    <strong className="text-slate-900">a) Diode Laser</strong>
                    <div className="text-slate-600">
                      अत्याधुनिक - शरीरावरील अनावश्यक केस कमी करण्यासाठी उपयुक्त
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">
                      b) Q. Switched Yag Laser
                    </strong>
                    <div className="text-slate-600">
                      तीळ, काळे डाग, गोंदण, जन्मखूण घालवण्यासाठी कार्बन स्किन
                      टायटनिंग फेशियल
                    </div>
                  </li>
                  <li>
                    <strong className="text-slate-900">
                      C) Low Level Laser Light
                    </strong>
                  </li>
                  <li>
                    <strong className="text-slate-900">• Hair Transplant</strong>
                  </li>
                  <li>
                    <strong className="text-slate-900">
                      • Advance AI Screen Screening
                    </strong>
                  </li>
                </ul>
              </div>
            </div>
          </aside>

          {/* Right Main Prescription Area */}
          <div className="flex flex-col justify-between space-y-4 sm:col-span-8">
            <div className="space-y-3">
              {/* Complaints / O/E & Findings */}
              {(prescription.complaints?.length > 0 ||
                prescription.findings?.length > 0) && (
                <div className="grid grid-cols-1 gap-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs sm:grid-cols-2">
                  {prescription.complaints?.length > 0 && (
                    <div>
                      <p className="font-bold text-slate-700 uppercase">
                        Complaints / O/E
                      </p>
                      <ul className="mt-1 list-disc pl-4 text-slate-800">
                        {prescription.complaints.map((c, i) => (
                          <li key={i}>{c}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {prescription.findings?.length > 0 && (
                    <div>
                      <p className="font-bold text-slate-700 uppercase">
                        O/E Findings
                      </p>
                      <ul className="mt-1 list-disc pl-4 text-slate-800">
                        {prescription.findings.map((f, i) => (
                          <li key={i}>{f}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {/* Rx Section */}
              <div>
                <div className="mb-2 flex items-center gap-2">
                  <span className="font-serif text-xl font-bold text-blue-700">
                    ℞
                  </span>
                  <h3 className="text-xs font-bold tracking-wider text-slate-700 uppercase">
                    Prescribed Medicines
                  </h3>
                </div>

                <div className="overflow-x-auto rounded-lg border border-slate-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead className="bg-slate-100 text-[11px] font-semibold text-slate-700 uppercase">
                      <tr>
                        <th className="px-2.5 py-2">#</th>
                        <th className="px-2.5 py-2">Medicine</th>
                        <th className="px-2.5 py-2">Dosage</th>
                        <th className="px-2.5 py-2">Frequency</th>
                        <th className="px-2.5 py-2">Timing</th>
                        <th className="px-2.5 py-2">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {prescription.medicines.map((med, index) => (
                        <tr key={`${med.medicineName}-${index}`}>
                          <td className="px-2.5 py-2 text-slate-500">
                            {index + 1}
                          </td>
                          <td className="px-2.5 py-2 font-semibold text-slate-900">
                            {med.medicineName}
                          </td>
                          <td className="px-2.5 py-2 text-slate-700">
                            {med.dosage}
                          </td>
                          <td className="px-2.5 py-2 text-slate-700">
                            {med.frequency}
                          </td>
                          <td className="px-2.5 py-2 text-slate-700">
                            {med.timing}
                          </td>
                          <td className="px-2.5 py-2 text-slate-700">
                            {med.duration}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Instructions */}
              {prescription.instructions?.length > 0 && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-xs">
                  <p className="font-bold text-emerald-900 uppercase">
                    Instructions (सूचना)
                  </p>
                  <ul className="mt-1 grid grid-cols-1 gap-x-4 gap-y-0.5 list-disc pl-4 text-slate-800 sm:grid-cols-2">
                    {prescription.instructions.map((inst, i) => (
                      <li key={i}>{inst}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Investigation & Fees */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Investigation / Advice
                  </p>
                  <p className="mt-1 text-xs text-slate-800">
                    {prescription.investigation || 'None specified'}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-200 p-3">
                  <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                    Consultation Fees &amp; Payment
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <p className="text-base font-bold text-slate-900">
                      ₹ {Number(prescription.consultationFees || 0).toFixed(2)}
                    </p>
                    {linkedPayment && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          linkedPayment.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-amber-50 text-amber-700'
                        }`}
                      >
                        {linkedPayment.status === 'Paid'
                          ? `Paid (${linkedPayment.paymentMode})`
                          : 'Pending'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Signature */}
            <div className="mt-6 flex items-end justify-between border-t border-slate-200 pt-3 text-xs text-slate-500">
              <p>Ph: {prescription.mobile || '—'}</p>
              <div className="text-right">
                <div className="mb-1 h-7 w-36 border-b border-slate-400" />
                <p className="font-semibold text-slate-800">
                  {prescription.doctorName || 'Dr. Prachi Deokar'}
                </p>
                <p className="text-[11px]">Authorized Signature</p>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Green Address Bar (as in 4th image) */}
        <div className="mt-4 rounded-md bg-emerald-700 px-4 py-2 text-center text-xs font-semibold text-white">
          कालठण रोड, जिल्हापरिषद शाळेसमोर MSEB (लाइट बोर्ड) च्या पुढे, इंदापूर,
          जि. पुणे
        </div>
      </div>

      {/* Action Buttons (hidden when printing) */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
        <button
          type="button"
          onClick={() => {
            dialogRef.current?.close();
            onClose();
          }}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Back / Close
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {!onConfirm && (
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print Prescription
            </button>
          )}

          {onConfirm && (
            <button
              type="button"
              onClick={onConfirm}
              className="inline-flex items-center gap-2 rounded-lg border border-blue-600 bg-white px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Confirm Prescription
            </button>
          )}

          {onSaveAndPrint && (
            <button
              type="button"
              onClick={onSaveAndPrint}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              Save &amp; Print
            </button>
          )}
        </div>
      </div>
    </dialog>
  );
}
