import React, { useState } from 'react';
import {
  Wrench,
  Plus,
  Search,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  X,
  FilePlus,
  Sparkles,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { adminStore } from './adminStore';
import { AdminServiceRecord } from './AdminTypes';

interface AdminServicesProps {
  darkMode: boolean;
}

export const AdminServices: React.FC<AdminServicesProps> = ({ darkMode }) => {
  const [search, setSearch] = useState('');
  const [modalService, setModalService] = useState<Partial<AdminServiceRecord> | null>(null);

  const services = adminStore.getServices();

  const filteredServices = services.filter((s) =>
    s.title.toLowerCase().includes(search.toLowerCase()) ||
    s.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleToggleStatus = (id: string) => {
    adminStore.toggleServiceStatus(id);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this service?')) {
      adminStore.deleteService(id);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalService?.title || !modalService.category) return;

    const record: AdminServiceRecord = {
      id: modalService.id || `SRV-${Date.now().toString().slice(-4)}`,
      title: modalService.title,
      category: modalService.category,
      description: modalService.description || '',
      iconName: modalService.iconName || 'Wrench',
      processingDays: Number(modalService.processingDays) || 3,
      fee: modalService.fee || '₹0 (Free)',
      enabled: modalService.enabled ?? true,
      totalSubmissions: modalService.totalSubmissions || 0,
      createdDate: modalService.createdDate || new Date().toISOString().split('T')[0],
    };

    adminStore.saveService(record);
    setModalService(null);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-100 flex items-center gap-2">
            <Wrench className="w-6 h-6 text-amber-400" />
            <span>Government Services Catalog</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Configure certificate issuing services, processing timelines, fees, and operational availability.
          </p>
        </div>

        <button
          onClick={() =>
            setModalService({
              title: '',
              category: 'Revenue',
              description: '',
              processingDays: 5,
              fee: 'Free',
              enabled: true,
            })
          }
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl shadow-lg shadow-amber-500/20 flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      {/* Search Bar */}
      <div
        className={`p-4 rounded-2xl border flex items-center gap-3 ${
          darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
        }`}
      >
        <Search className="w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search service title or category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={`w-full text-xs outline-none bg-transparent font-medium ${
            darkMode ? 'text-slate-100 placeholder:text-slate-500' : 'text-slate-800 placeholder:text-slate-400'
          }`}
        />
      </div>

      {/* Services List / Empty State */}
      {filteredServices.length === 0 ? (
        <div
          className={`p-12 text-center rounded-2xl border ${
            darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
          }`}
        >
          <Wrench className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-200">No Services Available</h3>
          <p className="text-xs text-slate-400 mt-2 max-w-sm mx-auto mb-4">
            There are currently no active services in the catalog. Click below to add a government service (e.g., Income Certificate, Caste Certificate, Residence Certificate).
          </p>
          <button
            onClick={() =>
              setModalService({
                title: 'Income Certificate',
                category: 'Revenue',
                description: 'Official income verification certificate issued by Tehsil / District Revenue Office.',
                processingDays: 7,
                fee: '₹15 Processing Fee',
                enabled: true,
              })
            }
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs rounded-xl cursor-pointer"
          >
            + Create Default Income Certificate Service
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredServices.map((service) => (
            <div
              key={service.id}
              className={`p-5 rounded-2xl border flex flex-col justify-between space-y-4 shadow-sm transition-all hover:border-amber-500/50 ${
                darkMode ? 'bg-[#0B132B] border-slate-800' : 'bg-white border-slate-200'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    {service.category}
                  </span>
                  <button
                    onClick={() => handleToggleStatus(service.id)}
                    className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-colors ${
                      service.enabled
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {service.enabled ? <ToggleRight className="w-3.5 h-3.5" /> : <ToggleLeft className="w-3.5 h-3.5" />}
                    <span>{service.enabled ? 'Enabled' : 'Disabled'}</span>
                  </button>
                </div>

                <div>
                  <h3 className="font-extrabold text-sm text-slate-100">{service.title}</h3>
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{service.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-2">
                  <div className="p-2 rounded-xl bg-slate-900/40 border border-slate-800 text-slate-300 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                    <span>{service.processingDays} Days Processing</span>
                  </div>
                  <div className="p-2 rounded-xl bg-slate-900/40 border border-slate-800 text-slate-300 flex items-center gap-1.5">
                    <IndianRupee className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="truncate">{service.fee}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs">
                <span className="text-[10px] text-slate-400">Submissions: {service.totalSubmissions}</span>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setModalService(service)}
                    className="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg cursor-pointer"
                    title="Edit Service"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(service.id)}
                    className="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                    title="Delete Service"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <form
            onSubmit={handleSave}
            className={`w-full max-w-lg rounded-2xl border p-6 space-y-4 shadow-2xl ${
              darkMode ? 'bg-[#0B132B] border-slate-800 text-slate-100' : 'bg-white border-slate-200 text-slate-800'
            }`}
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-bold text-sm text-amber-400">
                {modalService.id ? 'Edit Service Details' : 'Add New Government Service'}
              </h3>
              <button
                type="button"
                onClick={() => setModalService(null)}
                className="p-1 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-300 mb-1">Service Title</label>
                <input
                  type="text"
                  placeholder="e.g. Income Certificate, Caste Certificate, Domicile"
                  value={modalService.title || ''}
                  onChange={(e) => setModalService({ ...modalService, title: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Category</label>
                <input
                  type="text"
                  placeholder="e.g. Revenue, Social Welfare, Employment, Transport"
                  value={modalService.category || ''}
                  onChange={(e) => setModalService({ ...modalService, category: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-300 mb-1">Service Description</label>
                <textarea
                  rows={3}
                  placeholder="Describe mandatory guidelines, eligibility criteria, and certificate outcome..."
                  value={modalService.description || ''}
                  onChange={(e) => setModalService({ ...modalService, description: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium resize-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-300 mb-1">Processing SLA (Days)</label>
                  <input
                    type="number"
                    min={1}
                    value={modalService.processingDays || 3}
                    onChange={(e) => setModalService({ ...modalService, processingDays: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-300 mb-1">Government Fee</label>
                  <input
                    type="text"
                    placeholder="e.g. Free or ₹25"
                    value={modalService.fee || ''}
                    onChange={(e) => setModalService({ ...modalService, fee: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-700 bg-[#1C2541] outline-none text-slate-100 font-medium"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setModalService(null)}
                className="px-4 py-2 bg-slate-800 text-slate-300 hover:text-white rounded-xl font-bold text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl font-bold text-xs cursor-pointer"
              >
                Save Service
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
