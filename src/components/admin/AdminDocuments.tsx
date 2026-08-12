import React, { useState, useEffect } from 'react';
import {
  FileText,
  Search,
  Filter,
  Eye,
  Download,
  Trash2,
  CheckCircle2,
  X,
  CreditCard,
  User,
  PenTool,
  Fingerprint,
  Award,
  ShieldCheck
} from 'lucide-react';
import { adminStore } from './adminStore';
import { AdminDocumentRecord, DocumentCategory } from './AdminTypes';

interface AdminDocumentsProps {
  darkMode: boolean;
}

export const AdminDocuments: React.FC<AdminDocumentsProps> = ({ darkMode }) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [previewDoc, setPreviewDoc] = useState<AdminDocumentRecord | null>(null);
  const [documents, setDocuments] = useState<AdminDocumentRecord[]>(() => adminStore.getDocuments());

  useEffect(() => {
    const updateDocs = () => setDocuments(adminStore.getDocuments());
    updateDocs();
    return adminStore.subscribe(updateDocs);
  }, []);

  const categories: { label: string; value: string; icon: React.ReactNode }[] = [
    { label: 'All Documents', value: 'All', icon: <FileText className="w-3.5 h-3.5" /> },
    { label: 'Aadhaar', value: 'Aadhaar', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { label: 'PAN', value: 'PAN', icon: <CreditCard className="w-3.5 h-3.5" /> },
    { label: 'Passport Photo', value: 'Passport Photo', icon: <User className="w-3.5 h-3.5" /> },
    { label: 'Signature', value: 'Signature', icon: <PenTool className="w-3.5 h-3.5" /> },
    { label: 'Thumb Impression', value: 'Thumb Impression', icon: <Fingerprint className="w-3.5 h-3.5" /> },
    { label: 'Certificates', value: 'Certificates', icon: <Award className="w-3.5 h-3.5" /> },
  ];

  const filteredDocs = documents.filter((d) => {
    const matchesSearch =
      d.fileName.toLowerCase().includes(search.toLowerCase()) ||
      d.userName.toLowerCase().includes(search.toLowerCase()) ||
      d.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = activeCategory === 'All' || d.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this document from repository?')) {
      adminStore.deleteDocument(id);
      setDocuments(adminStore.getDocuments());
      if (previewDoc?.id === id) {
        setPreviewDoc(null);
      }
    }
  };

  const handleDownload = (doc: AdminDocumentRecord) => {
    if (!doc.fileUrl) return;
    const link = document.createElement('a');
    link.href = doc.fileUrl;
    link.download = doc.fileName || `${doc.category}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2">
            <FileText className="w-6 h-6 text-purple-400" />
            <span>Document Repository</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Centralized document storage for Aadhaar, PAN, Passport Photos, Signatures, Thumb Impressions & Certificates.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold rounded-xl">
            Total Files: {documents.length}
          </span>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setActiveCategory(cat.value)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer border ${
              activeCategory === cat.value
                ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/10'
                : darkMode
                ? 'bg-[#1C2541] border-slate-700/80 text-slate-300 hover:text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {cat.icon}
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Search Input */}
      <div
        className={`p-4 rounded-2xl border flex items-center gap-3 ${
          darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search by file name, applicant name, or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full text-xs outline-none bg-transparent font-medium ${
            darkMode ? 'text-slate-100 placeholder:text-slate-500' : 'text-slate-800 placeholder:text-slate-400'
          }`}
        />
        {search && (
          <button onClick={() => setSearch('')} className="p-1 text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Document Grid / Empty State */}
      {filteredDocs.length === 0 ? (
        <div
          className={`p-12 text-center rounded-2xl border ${
            darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Documents Available</h3>
          <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
            {search || activeCategory !== 'All'
              ? `No documents found matching category "${activeCategory}" or query "${search}".`
              : 'No citizen identity or proof documents have been uploaded yet.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredDocs.map((doc) => (
            <div
              key={doc.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between transition-all hover:border-purple-500/50 shadow-sm ${
                darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {doc.category}
                  </span>
                  <span className="text-[10px] text-slate-400 font-medium">{doc.uploadDate}</span>
                </div>

                <div className="h-36 rounded-xl bg-slate-900/60 border border-slate-800 flex items-center justify-center overflow-hidden p-2 relative group">
                  {doc.fileUrl ? (
                    <img
                      src={doc.fileUrl}
                      alt={doc.fileName}
                      className="max-h-full max-w-full object-contain rounded-lg"
                    />
                  ) : (
                    <FileText className="w-10 h-10 text-slate-600" />
                  )}

                  <div className="absolute inset-0 bg-slate-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => setPreviewDoc(doc)}
                      className="p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 cursor-pointer"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    {doc.fileUrl && (
                      <button
                        onClick={() => handleDownload(doc)}
                        className="p-2 bg-amber-500 text-slate-950 rounded-xl hover:bg-amber-600 cursor-pointer"
                        title="Download"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-xs text-slate-100 truncate">{doc.fileName}</h4>
                  <p className="text-[11px] text-slate-400 truncate">Applicant: {doc.userName}</p>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/60 mt-3 flex items-center justify-between">
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verified
                </span>

                <button
                  onClick={() => handleDelete(doc.id)}
                  className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                  title="Delete Document"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-2xl bg-[#0B132B] border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="font-bold text-sm text-amber-400">{previewDoc.category} Document Preview</h3>
                <p className="text-xs text-slate-400">Applicant: {previewDoc.userName}</p>
              </div>
              <button onClick={() => setPreviewDoc(null)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="min-h-[280px] bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center p-4">
              {previewDoc.fileUrl ? (
                <img src={previewDoc.fileUrl} alt="Preview" className="max-h-96 max-w-full object-contain rounded-lg" />
              ) : (
                <div className="text-center text-slate-500 space-y-1">
                  <FileText className="w-12 h-12 mx-auto" />
                  <p className="text-xs font-bold">Document Image Binary Not Renderable</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-400 font-medium">Uploaded: {previewDoc.uploadDate}</span>
              <div className="flex items-center gap-2">
                {previewDoc.fileUrl && (
                  <button
                    onClick={() => handleDownload(previewDoc)}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl cursor-pointer flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download File
                  </button>
                )}
                <button
                  onClick={() => setPreviewDoc(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
