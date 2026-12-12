import { useMemo, useState } from 'react';
import { Camera, Eye, ImagePlus, Search, Trash2, X } from 'lucide-react';
import { useHospital } from '../context/HospitalContext';

function compressImageToDataUrl(file, maxDim = 900, quality = 0.8) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function BeforeAfterPhotosPage() {
  const { patients, patientPhotos, savePatientPhoto, removePatientPhoto } =
    useHospital();
  const [query, setQuery] = useState('');
  const [activePatientId, setActivePatientId] = useState(null);
  const [uploadError, setUploadError] = useState('');

  const filteredPatients = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...patients].sort((a, b) =>
      a.fullName.localeCompare(b.fullName)
    );
    if (!q) return sorted;
    return sorted.filter(
      (p) =>
        p.fullName.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        p.mobile.includes(q)
    );
  }, [patients, query]);

  const activePatient = useMemo(
    () => patients.find((p) => p.id === activePatientId) || null,
    [patients, activePatientId]
  );

  const activePhotos = activePatient
    ? patientPhotos[activePatient.id] || {}
    : {};

  const handleFileChange = async (slot, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !activePatient) return;
    setUploadError('');
    try {
      const dataUrl = await compressImageToDataUrl(file);
      savePatientPhoto(activePatient.id, slot, dataUrl);
    } catch {
      setUploadError('Could not process this image. Please try another file.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Patient Before / After Photos
          </h2>
          <p className="text-xs text-slate-500">
            Patient name-wise treatment photo folders. Click View to see or
            upload Before &amp; After photos.
          </p>
        </div>

        <search className="w-full sm:w-72">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search patients"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patient name or ID..."
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm"
            />
          </div>
        </search>
      </div>

      {filteredPatients.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Camera
            className="mx-auto h-10 w-10 text-slate-400"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-slate-800">
            No matching patients found
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-xs">
          <div className="table-wrapper">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600 uppercase">
                <tr>
                  <th className="px-4 py-3">Patient Name</th>
                  <th className="px-4 py-3">Patient ID</th>
                  <th className="px-4 py-3">Before Photo</th>
                  <th className="px-4 py-3">After Photo</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredPatients.map((p) => {
                  const photos = patientPhotos[p.id] || {};
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-slate-900">
                          {p.fullName}
                        </p>
                        <p className="text-xs text-slate-500">
                          {p.age} yrs • {p.sex} • {p.mobile}
                        </p>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-blue-700">
                        {p.id}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            photos.before
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {photos.before ? 'Uploaded' : 'Not Uploaded'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            photos.after
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-500'
                          }`}
                        >
                          {photos.after ? 'Uploaded' : 'Not Uploaded'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setUploadError('');
                            setActivePatientId(p.id);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Patient Before/After Photo Folder Modal */}
      {activePatient && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
        >
          <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {activePatient.fullName} — Before &amp; After Photos
                </h3>
                <p className="text-xs text-slate-500">
                  ID: {activePatient.id} • {activePatient.age} yrs /{' '}
                  {activePatient.sex}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePatientId(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Close photo folder"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-6">
              {uploadError && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {uploadError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {/* BEFORE PHOTO */}
                <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-md bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800 uppercase">
                      Before Treatment
                    </span>
                    {activePhotos.before && (
                      <button
                        type="button"
                        onClick={() =>
                          removePatientPhoto(activePatient.id, 'before')
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white">
                    {activePhotos.before ? (
                      <img
                        src={activePhotos.before}
                        alt={`${activePatient.fullName} Before`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-400">
                        <Camera
                          className="mx-auto mb-2 h-8 w-8 text-slate-300"
                          aria-hidden="true"
                        />
                        No Before photo uploaded yet
                      </div>
                    )}
                  </div>

                  <label className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    {activePhotos.before
                      ? 'Replace Before Photo'
                      : 'Upload Before Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange('before', e)}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* AFTER PHOTO */}
                <div className="flex flex-col rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-md bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800 uppercase">
                      After Treatment
                    </span>
                    {activePhotos.after && (
                      <button
                        type="button"
                        onClick={() =>
                          removePatientPhoto(activePatient.id, 'after')
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Remove
                      </button>
                    )}
                  </div>

                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white">
                    {activePhotos.after ? (
                      <img
                        src={activePhotos.after}
                        alt={`${activePatient.fullName} After`}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <div className="p-4 text-center text-xs text-slate-400">
                        <Camera
                          className="mx-auto mb-2 h-8 w-8 text-slate-300"
                          aria-hidden="true"
                        />
                        No After photo uploaded yet
                      </div>
                    )}
                  </div>

                  <label className="mt-3 inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700">
                    <ImagePlus className="h-4 w-4" aria-hidden="true" />
                    {activePhotos.after
                      ? 'Replace After Photo'
                      : 'Upload After Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange('after', e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
