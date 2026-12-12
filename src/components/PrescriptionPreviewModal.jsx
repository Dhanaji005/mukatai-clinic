import { useEffect, useId, useRef } from 'react';
import { CheckCircle2, Printer, X } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

function MuktaiEmblem({ className = 'h-12 w-12' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="22" cy="18" r="5.5" fill="#1d6fa5" />
      <path
        d="M10 48C10 35 16 27 22 27C28 27 32 34 32 48H25C25 39 23.5 34 22 34C20.5 34 17 39 17 48H10Z"
        fill="#1d6fa5"
      />
      <circle cx="42" cy="16" r="6" fill="#2e7d32" />
      <path
        d="M28 48C28 33 35 25 42 25C49 25 54 33 54 48H46C46 38 44 33 42 33C40 33 36 38 36 48H28Z"
        fill="#2e7d32"
      />
    </svg>
  );
}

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
      <div className="print-area flex max-h-[78vh] flex-col justify-between overflow-y-auto bg-white p-5 sm:p-6 print:max-h-[280mm] print:h-[280mm] print:overflow-hidden print:p-3">
        <div className="flex flex-1 flex-col">
          {/* Top Letterhead Header */}
          <div className="grid grid-cols-12 items-center gap-2 border-b-2 border-slate-600 pb-2.5">
            <div className="col-span-6 flex items-center gap-3 pr-2">
              <MuktaiEmblem className="h-14 w-14 shrink-0" />
              <div>
                <p className="text-xl font-extrabold leading-tight tracking-tight text-slate-900">
                  डॉ. देवकर
                </p>
                <p className="text-base font-extrabold leading-tight text-[#1b5e8a]">
                  मुक्ताई हॉस्पिटल
                </p>
                <p className="text-[11px] font-bold text-slate-800">
                  बालरोग, त्वचा रोग व लेसर सेंटर
                </p>
              </div>
            </div>

            <div className="col-span-3 border-l border-slate-400 pl-2.5 text-[10.5px] leading-snug">
              <p className="font-bold text-slate-900">डॉ. प्राची देवकर</p>
              <p className="text-slate-700">B.A.M.S. PGDCC, C.S.N.</p>
              <p className="text-slate-700">Reg. No. I-47510-A</p>
              <p className="text-slate-800">त्वचारोग, सौंदर्य तज्ज्ञ</p>
              <p className="font-bold text-slate-900">+91 94218 80227</p>
            </div>

            <div className="col-span-3 border-l border-slate-400 pl-2.5 text-[10.5px] leading-snug">
              <p className="font-bold text-slate-900">डॉ. अमित देवकर</p>
              <p className="text-slate-700">B.A.M.S. PGD</p>
              <p className="text-slate-700">Reg. No. I-49622-A-1</p>
              <p className="text-slate-800">बालरोग</p>
              <p className="font-bold text-slate-900">+91 94204 47152</p>
            </div>
          </div>

          {/* Name & Date Row */}
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-500 pb-1.5 text-xs">
            <div>
              <span className="font-bold text-slate-900">नाव: </span>
              <span className="font-bold text-slate-900">
                {prescription.patientName}
              </span>
              <span className="ml-2 text-[11px] text-slate-700">
                ({prescription.age} yrs / {prescription.sex}
                {prescription.mobile ? ` • Ph: ${prescription.mobile}` : ''} •{' '}
                {prescription.patientId})
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span>
                <strong className="text-slate-900">दि.: </strong>
                <span className="font-semibold text-slate-900">
                  {prescription.lastUpdatedDate || prescription.date}
                </span>
              </span>
              {prescription.id && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700">
                  {prescription.id}
                </span>
              )}
            </div>
          </div>

          {/* Full Page 2-Column Layout: Left Clinic Services + Right Rx */}
          <div className="mt-2.5 grid flex-1 grid-cols-12 gap-3">
            {/* Left Column — Exact Clinic Services from 4th Image */}
            <aside className="col-span-4 flex flex-col justify-between border-r border-slate-400 pr-2.5 text-[9.5px] leading-[1.38] text-slate-800">
              <div className="space-y-2">
                <div>
                  <p className="font-bold text-[#1d5fa7] underline">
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
                  <p className="mt-1 font-bold text-[#1d5fa7]">
                    सुसज्ज आंतररुग्ण विभाग
                  </p>
                </div>

                <div>
                  <p className="font-bold text-[#1d5fa7] underline">
                    त्वचा विभाग
                  </p>
                  <ul className="mt-0.5 space-y-0.5">
                    <li>
                      <strong className="text-slate-900">
                        • Chemical Peeling
                      </strong>
                      <div className="text-slate-700">
                        चेहऱ्यावरील काळे डाग, वांग, इ. उपचार
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">
                        • Dermaroller Dermapen
                      </strong>
                      <div className="text-slate-700">
                        मुरुमांचे व्रण, सुरकुत्या, इ. साठी उपचार
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">• Hydrafacial</strong>
                      <div className="text-slate-700">
                        स्किन हायड्रेशन आणि ब्लॅक हेड रिमूव्हल
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">
                        • Microdermabrasion / Skin Polishing System
                      </strong>
                      <div className="text-slate-700">
                        निस्तेज त्वचा, सुरकुत्या इ. साठी उपचार
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">
                        • Electro / Radio Surgery
                      </strong>
                      <div className="text-slate-700">
                        मस, चामखिळ, कुरुप, च्हांगा इ. साठी उपचार
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">• Puva Therapy</strong>
                      <div className="text-slate-700">
                        कोड, सोरियासिस साठी उपचार
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">
                        • Mesotherapy / PRP
                      </strong>
                      <div className="text-slate-700">
                        केसांच्या सर्व समस्यांसाठी उपचार
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">• Otoplasty</strong>
                      <div className="text-slate-700">कान शिवणे</div>
                    </li>
                    <li>
                      <strong className="text-slate-900">
                        • Excision Surgery
                      </strong>
                      <div className="text-slate-700">गाठ काढणे</div>
                    </li>
                    <li>
                      <strong className="text-slate-900">• Skin Biopsy</strong>
                      <div className="text-slate-700">
                        जुनाट व निदानविरहित त्वचारोगांसाठी
                      </div>
                    </li>
                  </ul>
                </div>

                <div>
                  <p className="font-bold text-[#1d5fa7] underline">Lasers</p>
                  <ul className="mt-0.5 space-y-0.5">
                    <li>
                      <strong className="text-slate-900">a) Diode Laser</strong>
                      <div className="text-slate-700">
                        अत्याधुनिक - शरीरावरील अनावश्यक केस कमी करण्यासाठी
                        उपयुक्त
                      </div>
                    </li>
                    <li>
                      <strong className="text-slate-900">
                        b) Q. Switched Yag Laser
                      </strong>
                      <div className="text-slate-700">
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
                      <strong className="text-slate-900">
                        • Hair Transplant
                      </strong>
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
            <div className="relative col-span-8 flex flex-col justify-between space-y-3 pl-1">
              {/* Subtle Center Watermark Emblem */}
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
                <MuktaiEmblem className="h-64 w-64" />
              </div>

              <div className="relative z-10 space-y-3">
                {/* Complaints / O/E & Findings */}
                {(prescription.complaints?.length > 0 ||
                  prescription.findings?.length > 0) && (
                  <div className="grid grid-cols-2 gap-3 border-b border-slate-200 pb-2 text-[11px]">
                    {prescription.complaints?.length > 0 && (
                      <div>
                        <p className="font-bold text-slate-800 uppercase">
                          Complaints / O/E:
                        </p>
                        <ul className="mt-0.5 list-disc pl-4 text-slate-800">
                          {prescription.complaints.map((c, i) => (
                            <li key={i}>{c}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {prescription.findings?.length > 0 && (
                      <div>
                        <p className="font-bold text-slate-800 uppercase">
                          O/E Findings:
                        </p>
                        <ul className="mt-0.5 list-disc pl-4 text-slate-800">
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
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span className="font-serif text-xl font-bold text-[#1d5fa7]">
                      ℞
                    </span>
                    <h3 className="text-xs font-bold tracking-wider text-slate-800 uppercase">
                      Prescribed Medicines
                    </h3>
                  </div>

                  <table className="w-full border-collapse text-left text-[11px]">
                    <thead className="border-y border-slate-300 bg-slate-50/80 text-[10px] font-bold text-slate-700 uppercase">
                      <tr>
                        <th className="px-2 py-1.5">#</th>
                        <th className="px-2 py-1.5">Medicine</th>
                        <th className="px-2 py-1.5">Dosage</th>
                        <th className="px-2 py-1.5">Frequency</th>
                        <th className="px-2 py-1.5">Timing</th>
                        <th className="px-2 py-1.5">Duration</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {prescription.medicines.map((med, index) => (
                        <tr key={`${med.medicineName}-${index}`}>
                          <td className="px-2 py-1.5 text-slate-500">
                            {index + 1}
                          </td>
                          <td className="px-2 py-1.5 font-semibold text-slate-900">
                            {med.medicineName}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.dosage}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.frequency}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.timing}
                          </td>
                          <td className="px-2 py-1.5 text-slate-800">
                            {med.duration}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Instructions */}
                {prescription.instructions?.length > 0 && (
                  <div className="border-t border-slate-200 pt-2 text-[11px]">
                    <p className="font-bold text-emerald-800 uppercase">
                      Instructions (सूचना):
                    </p>
                    <ul className="mt-0.5 grid grid-cols-2 gap-x-3 gap-y-0.5 list-disc pl-4 text-slate-800">
                      {prescription.instructions.map((inst, i) => (
                        <li key={i}>{inst}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Investigation & Fees */}
                <div className="grid grid-cols-2 gap-3 border-t border-slate-200 pt-2 text-[11px]">
                  <div>
                    <p className="text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                      Investigation / Advice
                    </p>
                    <p className="mt-0.5 text-slate-800">
                      {prescription.investigation || 'None specified'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-bold tracking-wider text-slate-600 uppercase">
                      Consultation Fees
                    </p>
                    <div className="mt-0.5 flex items-center justify-end gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        ₹ {Number(prescription.consultationFees || 0).toFixed(2)}
                      </span>
                      {linkedPayment && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            linkedPayment.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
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

              {/* Signature pinned at bottom right */}
              <div className="relative z-10 mt-auto flex items-end justify-end pt-4 text-[11px] text-slate-600">
                <div className="text-right">
                  <div className="mb-1 h-7 w-40 border-b border-slate-400" />
                  <p className="font-bold text-slate-900">
                    {prescription.doctorName || 'डॉ. प्राची देवकर'}
                  </p>
                  <p className="text-[10px]">Authorized Signature</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Blue-Green Gradient Address Bar (exact match to 4th image) */}
        <div
          style={{
            background:
              'linear-gradient(90deg, #1b5e8a 0%, #2e7d32 55%, #3d8b40 100%)',
          }}
          className="mt-3 rounded-sm px-4 py-2 text-center text-xs font-bold tracking-wide text-white"
        >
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
