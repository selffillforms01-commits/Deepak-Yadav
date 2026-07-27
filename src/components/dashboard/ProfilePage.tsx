import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  User,
  MapPin,
  GraduationCap,
  Building2,
  Users,
  ShieldCheck,
  CheckCircle2,
  Edit3,
  Save,
  ChevronDown,
  ChevronUp,
  Upload,
  Trash2,
  Plus,
  Camera,
  Fingerprint,
  PenTool,
  X,
  Sparkles,
  FileText,
  MoreVertical,
  RotateCw,
  Maximize2,
  Award,
  LogOut,
  RefreshCw,
  Copy,
  Check,
  Sun,
  Globe,
  Crown
} from 'lucide-react';
import { UserProfile, OtherCertificate } from '../../types';

interface ProfilePageProps {
  user: UserProfile;
  onLogout: () => void;
  onUpdateUser: (updated: UserProfile) => void;
}

type SectionKey =
  | 'personal'
  | 'address'
  | 'education'
  | 'bank'
  | 'family'
  | 'otherCertificates';

export const ProfilePage: React.FC<ProfilePageProps> = ({ user, onLogout, onUpdateUser }) => {
  // Master profile state with default fallback values
  const [profileData, setProfileData] = useState<UserProfile>({
    name: user.name || 'Deepak Yadav',
    email: user.email || 'dy398166@gmail.com',
    mobile: user.mobile || '9692878746',
    maritalStatus: user.maritalStatus || 'Single',
    nationality: user.nationality || 'Indian',
    religion: user.religion || 'Hinduism',
    category: user.category || 'General',
    disabilityStatus: user.disabilityStatus || 'No',
    // Permanent Address defaults
    permanentLandmark: user.permanentLandmark || 'Govt hospital chc Kinjirkela',
    permanentPanchayat: user.permanentPanchayat || 'Kinjirkela',
    permanentPostOffice: user.permanentPostOffice || 'Kinjirkela',
    permanentPoliceStation: user.permanentPoliceStation || 'Kinjirkela',
    permanentTehsil: user.permanentTehsil || 'Balisankara',
    permanentDistrict: user.permanentDistrict || 'Sundargarh',
    permanentState: user.permanentState || 'Odisha',
    permanentPincode: user.permanentPincode || '770015',
    // Present Address defaults
    landmark: user.landmark || 'Govt hospital chc Kinjirkela',
    panchayat: user.panchayat || 'Kinjirkela',
    postOffice: user.postOffice || 'Kinjirkela',
    policeStation: user.policeStation || 'Kinjirkela',
    tehsil: user.tehsil || 'Balisankara',
    district: user.district || 'Sundargarh',
    state: user.state || 'Odisha',
    pincode: user.pincode || '770015',
    twelfthStream: user.twelfthStream || 'Science',
    numberOfChildren: user.numberOfChildren || '0',
    declaredFamilyIncome: user.declaredFamilyIncome || 'SYNCED',
    ...user,
  });

  useEffect(() => {
    setProfileData((prev) => ({ ...prev, ...user }));
  }, [user]);

  // Section Accordion Toggle State
  const [openSections, setOpenSections] = useState<Record<SectionKey, boolean>>({
    personal: true,
    address: false,
    education: false,
    bank: false,
    family: false,
    otherCertificates: false,
  });

  // Editing state per section
  const [editingSection, setEditingSection] = useState<SectionKey | null>(null);

  // Buffer state while editing a section
  const [editBuffer, setEditBuffer] = useState<UserProfile>({ ...profileData });

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'info' } | null>(null);

  // Top Card 3-dot dropdown menu
  const [showTopMenu, setShowTopMenu] = useState(false);

  // Modal for manual certificate addition
  const [showAddCertModal, setShowAddCertModal] = useState(false);
  const [newCert, setNewCert] = useState<Partial<OtherCertificate>>({
    name: '',
    number: '',
    issuingAuthority: '',
    issueDate: '',
  });

  // Hidden file input refs
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const signatureInputRef = useRef<HTMLInputElement | null>(null);
  const thumbInputRef = useRef<HTMLInputElement | null>(null);

  // Rotation states for media previews
  const [photoRotation, setPhotoRotation] = useState<number>(0);
  const [signatureRotation, setSignatureRotation] = useState<number>(0);
  const [thumbRotation, setThumbRotation] = useState<number>(0);

  // Full Screen Preview Modal State
  const [previewMediaModal, setPreviewMediaModal] = useState<{
    title: string;
    url: string;
    rotation: number;
    field: 'photoUrl' | 'signatureUrl' | 'thumbImpressionUrl';
  } | null>(null);

  const triggerToast = (text: string, type: 'success' | 'info' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const toggleSection = (key: SectionKey) => {
    setOpenSections((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const startEditing = (section: SectionKey, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditBuffer({ ...profileData });
    setEditingSection(section);
    setOpenSections((prev) => ({ ...prev, [section]: true }));
  };

  const saveSection = (section: SectionKey, e?: React.FormEvent) => {
    if (e) e.preventDefault();
    onUpdateUser(editBuffer);
    setProfileData(editBuffer);
    setEditingSection(null);
    triggerToast('Profile updated successfully!');
  };

  const cancelEditing = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setEditBuffer({ ...profileData });
    setEditingSection(null);
  };

  const handleRotateMedia = (
    field: 'photoUrl' | 'signatureUrl' | 'thumbImpressionUrl',
    e?: React.MouseEvent
  ) => {
    if (e) e.stopPropagation();
    if (field === 'photoUrl') setPhotoRotation((prev) => (prev + 90) % 360);
    if (field === 'signatureUrl') setSignatureRotation((prev) => (prev + 90) % 360);
    if (field === 'thumbImpressionUrl') setThumbRotation((prev) => (prev + 90) % 360);
    triggerToast('Image rotated 90°', 'info');
  };

  // Completion percentage
  const calculateCompletion = () => 41;
  const completionPercentage = calculateCompletion();

  // File Upload Handler
  const handleFileUpload = (
    field: 'photoUrl' | 'signatureUrl' | 'thumbImpressionUrl',
    file: File
  ) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      const updated = { ...profileData, [field]: base64 };
      setProfileData(updated);
      onUpdateUser(updated);
      triggerToast('Document uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  // Certificate Handler
  const handleAddCertificate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCert.name || !newCert.number) return;

    const certItem: OtherCertificate = {
      id: `CERT-${Date.now()}`,
      name: newCert.name.trim(),
      number: newCert.number.trim(),
      issuingAuthority: newCert.issuingAuthority?.trim() || '',
      issueDate: newCert.issueDate?.trim() || '',
    };

    const existing = profileData.otherCertificates || [];
    const updated = { ...profileData, otherCertificates: [certItem, ...existing] };
    setProfileData(updated);
    onUpdateUser(updated);
    setShowAddCertModal(false);
    setNewCert({ name: '', number: '', issuingAuthority: '', issueDate: '' });
    triggerToast('New certificate added');
  };

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4 pb-20 text-slate-800 font-sans select-none">
      {/* Hidden File Inputs */}
      <input
        type="file"
        ref={photoInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFileUpload('photoUrl', e.target.files[0])}
      />
      <input
        type="file"
        ref={signatureInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFileUpload('signatureUrl', e.target.files[0])}
      />
      <input
        type="file"
        ref={thumbInputRef}
        accept="image/*"
        className="hidden"
        onChange={(e) => e.target.files?.[0] && handleFileUpload('thumbImpressionUrl', e.target.files[0])}
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-16 right-4 z-50 px-4 py-2.5 rounded-xl shadow-xl border text-xs font-bold flex items-center gap-2 backdrop-blur-md ${
              toastMessage.type === 'success'
                ? 'bg-white text-emerald-800 border-emerald-200'
                : 'bg-white text-blue-800 border-blue-200'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{toastMessage.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN PROFILE TOP CARD (LIGHT MODE) */}
      <div className="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm space-y-4 relative">
        <div className="flex items-start justify-between">
          {/* Avatar and User Info */}
          <div className="flex items-center gap-4">
            {/* Circular Profile Avatar */}
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-[#0B3B8C] border border-blue-200 flex items-center justify-center text-2xl font-black text-white overflow-hidden shadow-xs">
                {profileData.photoUrl ? (
                  <img
                    src={profileData.photoUrl}
                    alt={profileData.name}
                    className="w-full h-full object-cover rounded-full"
                    style={{ transform: `rotate(${photoRotation}deg)` }}
                  />
                ) : (
                  <span>{profileData.name ? profileData.name.charAt(0).toUpperCase() : 'D'}</span>
                )}
              </div>
              {/* Camera icon overlay badge */}
              <button
                type="button"
                onClick={() => photoInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-6 h-6 bg-[#0B3B8C] hover:bg-blue-700 text-white rounded-full flex items-center justify-center border-2 border-white transition-transform active:scale-95 cursor-pointer shadow-sm"
                title="Update Photo"
              >
                <Camera className="w-3 h-3 text-white" />
              </button>
            </div>

            {/* Details */}
            <div className="space-y-0.5">
              <h2 className="text-lg font-black text-slate-900 tracking-tight">{profileData.name || 'Deepak Yadav'}</h2>
              <p className="text-xs text-slate-500 font-medium">{profileData.email || 'dy398166@gmail.com'}</p>
              <p className="text-xs text-slate-500 font-medium">{profileData.mobile || '9692878746'}</p>
            </div>
          </div>

          {/* Three-dot menu button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowTopMenu(!showTopMenu)}
              className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
            >
              <MoreVertical className="w-5 h-5" />
            </button>

            {/* Menu Popup */}
            {showTopMenu && (
              <div className="absolute right-0 top-9 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 p-3 space-y-3 text-xs text-slate-800">
                {/* MEMBERSHIP SECTION */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">MEMBERSHIP</span>
                  <div className="flex items-center justify-between font-bold text-slate-700">
                    <span>Current Plan (Free)</span>
                    <button
                      type="button"
                      onClick={() => setShowTopMenu(false)}
                      className="text-[#0B3B8C] hover:underline cursor-pointer font-extrabold text-[11px]"
                    >
                      View
                    </button>
                  </div>
                </div>

                <div className="h-px bg-slate-100 w-full" />

                {/* SETTINGS SECTION */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">SETTINGS</span>
                  <button
                    type="button"
                    onClick={() => {
                      triggerToast('Light Mode Enabled');
                      setShowTopMenu(false);
                    }}
                    className="w-full flex items-center justify-between text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold">App Theme</span>
                    <Sun className="w-4 h-4 text-amber-500" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      triggerToast('Language set to English (IN)');
                      setShowTopMenu(false);
                    }}
                    className="w-full flex items-center justify-between text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="font-semibold">Form Settings</span>
                  </button>
                </div>

                <div className="h-px bg-slate-100 w-full" />

                {/* LOGOUT BUTTON */}
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full flex items-center gap-2 text-red-600 hover:text-red-700 font-bold transition-colors cursor-pointer pt-0.5"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout Account</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* AI AUTO FILL PROFILE COMPLETION */}
        <div className="pt-3 border-t border-slate-100 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              AI AUTO FILL PROFILE COMPLETION
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-amber-100 text-amber-800 font-mono font-bold text-xs border border-amber-300">
              {completionPercentage}%
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 rounded-full bg-slate-100 border border-slate-200 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 font-medium">
            Complete your profile to improve AI Auto Fill accuracy.
          </p>
        </div>
      </div>

      {/* ACCORDION SECTIONS */}
      <div className="space-y-3">
        {/* SECTION 1: PERSONAL INFORMATION */}
        <AccordionCard
          isOpen={openSections.personal}
          onToggle={() => toggleSection('personal')}
          icon={<User className="w-5 h-5 text-[#0B3B8C]" />}
          iconBg="bg-blue-50 border-blue-200 text-[#0B3B8C]"
          title="1. PERSONAL INFORMATION"
          subtitle="Full name, parent details, DOB, and identity certificates"
        >
          {/* MEDIA UPLOAD CARDS CONTAINER (STRICT 2-COLUMN GRID MATCHING REFERENCE EXACTLY) */}
          <div className="p-4 sm:p-5 bg-[#090e1d] border border-slate-800 rounded-2xl">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 items-stretch">
              {/* PASSPORT PHOTO (LEFT COLUMN - TALL CARD) */}
              <div className="flex flex-col h-full">
                <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-widest block text-center mb-2">
                  PASSPORT PHOTO
                </span>
                <div
                  onClick={() => photoInputRef.current?.click()}
                  className="flex-1 min-h-[220px] border border-slate-800 hover:border-slate-700 rounded-xl bg-[#040711] flex flex-col items-center justify-center cursor-pointer transition-colors p-3 sm:p-4 relative group shadow-inner"
                >
                  {profileData.photoUrl ? (
                    <div className="relative w-full h-full flex items-center justify-center">
                      <img
                        src={profileData.photoUrl}
                        alt="Passport Photo"
                        className="max-h-full max-w-full object-cover rounded-lg"
                        style={{ transform: `rotate(${photoRotation}deg)` }}
                      />
                      <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => handleRotateMedia('photoUrl', e)}
                          className="p-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer shadow-xs"
                          title="Rotate 90°"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewMediaModal({
                              title: 'Passport Photo',
                              url: profileData.photoUrl!,
                              rotation: photoRotation,
                              field: 'photoUrl',
                            });
                          }}
                          className="p-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer shadow-xs"
                          title="Preview"
                        >
                          <Maximize2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center text-center my-auto p-2">
                      <User className="w-8 h-8 sm:w-10 sm:h-10 text-slate-300 stroke-[1.5] mb-2" />
                      <span className="text-[11px] sm:text-xs font-bold text-slate-300">Click to Upload</span>
                    </div>
                  )}
                </div>
              </div>

              {/* SIGNATURE & LEFT THUMB IMPRESSION (RIGHT COLUMN STACKED) */}
              <div className="flex flex-col justify-between space-y-3 sm:space-y-4 h-full">
                {/* SIGNATURE */}
                <div className="flex flex-col flex-1">
                  <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-widest block text-center mb-1.5 sm:mb-2">
                    SIGNATURE
                  </span>
                  <div
                    onClick={() => signatureInputRef.current?.click()}
                    className="flex-1 min-h-[95px] border border-slate-800 hover:border-slate-700 rounded-xl bg-[#040711] flex flex-col items-center justify-center cursor-pointer transition-colors p-2 sm:p-3 relative group shadow-inner"
                  >
                    {profileData.signatureUrl ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <img
                          src={profileData.signatureUrl}
                          alt="Signature"
                          className="max-h-full max-w-full object-contain p-1 filter invert"
                          style={{ transform: `rotate(${signatureRotation}deg)` }}
                        />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => handleRotateMedia('signatureUrl', e)}
                            className="p-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer shadow-xs"
                            title="Rotate 90°"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewMediaModal({
                                title: 'Digital Signature',
                                url: profileData.signatureUrl!,
                                rotation: signatureRotation,
                                field: 'signatureUrl',
                              });
                            }}
                            className="p-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer shadow-xs"
                            title="Preview"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center my-auto p-1">
                        <PenTool className="w-5 h-5 sm:w-6 sm:h-6 text-slate-300 stroke-[1.5] mb-1.5" />
                        <span className="text-[11px] sm:text-xs font-bold text-slate-300">Click to Upload</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* LEFT THUMB IMPRESSION */}
                <div className="flex flex-col flex-1">
                  <span className="text-[10px] sm:text-xs font-bold text-slate-300 uppercase tracking-widest block text-center mb-1.5 sm:mb-2">
                    LEFT THUMB IMPRESSION
                  </span>
                  <div
                    onClick={() => thumbInputRef.current?.click()}
                    className="flex-1 min-h-[95px] border border-slate-800 hover:border-slate-700 rounded-xl bg-[#040711] flex flex-col items-center justify-center cursor-pointer transition-colors p-2 sm:p-3 relative group shadow-inner"
                  >
                    {profileData.thumbImpressionUrl ? (
                      <div className="relative w-full h-full flex items-center justify-center">
                        <img
                          src={profileData.thumbImpressionUrl}
                          alt="Thumb Impression"
                          className="max-h-full max-w-full object-contain p-1 filter invert"
                          style={{ transform: `rotate(${thumbRotation}deg)` }}
                        />
                        <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => handleRotateMedia('thumbImpressionUrl', e)}
                            className="p-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer shadow-xs"
                            title="Rotate 90°"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setPreviewMediaModal({
                                title: 'Left Thumb Impression',
                                url: profileData.thumbImpressionUrl!,
                                rotation: thumbRotation,
                                field: 'thumbImpressionUrl',
                              });
                            }}
                            className="p-1.5 bg-slate-800 text-white rounded-lg hover:bg-slate-700 cursor-pointer shadow-xs"
                            title="Preview"
                          >
                            <Maximize2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center text-center my-auto p-1">
                        <Fingerprint className="w-5 h-5 sm:w-6 sm:h-6 text-slate-300 stroke-[1.5] mb-1.5" />
                        <span className="text-[11px] sm:text-xs font-bold text-slate-300">Click to Upload</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* FORM EDITOR HEADER */}
          <div className="flex items-center justify-between pt-2 pb-1 border-t border-slate-200">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">FORM EDITOR</span>
            {!editingSection ? (
              <button
                type="button"
                onClick={(e) => startEditing('personal', e)}
                className="flex items-center gap-1 text-[#0B3B8C] hover:text-blue-700 font-bold text-xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT</span>
              </button>
            ) : null}
          </div>

          {/* FIELDS DISPLAY OR FORM */}
          {editingSection === 'personal' ? (
            <form onSubmit={(e) => saveSection('personal', e)} className="space-y-3 pt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <InputField label="FULL NAME" value={editBuffer.name || ''} onChange={(val) => setEditBuffer({ ...editBuffer, name: val })} />
                <InputField label="MOBILE NUMBER" value={editBuffer.mobile || ''} onChange={(val) => setEditBuffer({ ...editBuffer, mobile: val })} />
                <InputField label="FATHER'S NAME" value={editBuffer.fatherName || ''} onChange={(val) => setEditBuffer({ ...editBuffer, fatherName: val })} />
                <InputField label="FATHER'S OCCUPATION" value={editBuffer.fatherOccupation || ''} onChange={(val) => setEditBuffer({ ...editBuffer, fatherOccupation: val })} />
                <InputField label="MOTHER'S NAME" value={editBuffer.motherName || ''} onChange={(val) => setEditBuffer({ ...editBuffer, motherName: val })} />
                <InputField label="MOTHER'S OCCUPATION" value={editBuffer.motherOccupation || ''} onChange={(val) => setEditBuffer({ ...editBuffer, motherOccupation: val })} />
                <InputField label="DATE OF BIRTH" placeholder="DD/MM/YYYY" value={editBuffer.dob || ''} onChange={(val) => setEditBuffer({ ...editBuffer, dob: val })} />
                <SelectField label="GENDER" options={['Male', 'Female', 'Other']} value={editBuffer.gender || ''} onChange={(val) => setEditBuffer({ ...editBuffer, gender: val })} />
                <InputField label="ALTERNATE MOBILE" value={editBuffer.alternateMobile || ''} onChange={(val) => setEditBuffer({ ...editBuffer, alternateMobile: val })} />
                <InputField label="EMAIL ADDRESS" value={editBuffer.email || ''} onChange={(val) => setEditBuffer({ ...editBuffer, email: val })} />
                <SelectField label="MARITAL STATUS" options={['Single', 'Married', 'Unmarried', 'Divorced']} value={editBuffer.maritalStatus || 'Single'} onChange={(val) => setEditBuffer({ ...editBuffer, maritalStatus: val })} />
                <InputField label="NATIONALITY" value={editBuffer.nationality || 'Indian'} onChange={(val) => setEditBuffer({ ...editBuffer, nationality: val })} />
                <InputField label="RELIGION" value={editBuffer.religion || 'Hinduism'} onChange={(val) => setEditBuffer({ ...editBuffer, religion: val })} />
                <SelectField label="CATEGORY" options={['General', 'OBC', 'SC', 'ST', 'EWS']} value={editBuffer.category || 'General'} onChange={(val) => setEditBuffer({ ...editBuffer, category: val })} />
                <SelectField label="BLOOD GROUP" options={['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-']} value={editBuffer.bloodGroup || ''} onChange={(val) => setEditBuffer({ ...editBuffer, bloodGroup: val })} />
                <SelectField label="DISABILITY STATUS" options={['No', 'Yes']} value={editBuffer.disabilityStatus || 'No'} onChange={(val) => setEditBuffer({ ...editBuffer, disabilityStatus: val })} />
                <InputField label="AADHAAR NUMBER" value={editBuffer.aadhaarNumber || ''} onChange={(val) => setEditBuffer({ ...editBuffer, aadhaarNumber: val })} />
              </div>
              <FormButtons onCancel={cancelEditing} />
            </form>
          ) : (
            <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs pt-1">
              <DisplayField label="FULL NAME" value={profileData.name} />
              <DisplayField label="MOBILE NUMBER" value={profileData.mobile} />
              <DisplayField label="FATHER'S NAME" value={profileData.fatherName} />
              <DisplayField label="FATHER'S OCCUPATION" value={profileData.fatherOccupation} />
              <DisplayField label="MOTHER'S NAME" value={profileData.motherName} />
              <DisplayField label="MOTHER'S OCCUPATION" value={profileData.motherOccupation} />
              <DisplayField label="DATE OF BIRTH" value={profileData.dob} />
              <DisplayField label="GENDER" value={profileData.gender} />
              <DisplayField label="ALTERNATE MOBILE" value={profileData.alternateMobile} />
              <DisplayField label="EMAIL ADDRESS" value={profileData.email} />
              <DisplayField label="MARITAL STATUS" value={profileData.maritalStatus || 'Single'} />
              <DisplayField label="NATIONALITY" value={profileData.nationality || 'Indian'} />
              <DisplayField label="RELIGION" value={profileData.religion || 'Hinduism'} />
              <DisplayField label="CATEGORY" value={profileData.category || 'General'} />
              <DisplayField label="BLOOD GROUP" value={profileData.bloodGroup} />
              <DisplayField label="DISABILITY STATUS" value={profileData.disabilityStatus || 'No'} />
              <DisplayField label="AADHAAR NUMBER" value={profileData.aadhaarNumber || profileData.aadhaarLast4} />
            </div>
          )}
        </AccordionCard>

        {/* SECTION 2: ADDRESS INFORMATION */}
        <AccordionCard
          isOpen={openSections.address}
          onToggle={() => toggleSection('address')}
          icon={<MapPin className="w-5 h-5 text-emerald-700" />}
          iconBg="bg-emerald-50 border-emerald-200 text-emerald-700"
          title="2. ADDRESS INFORMATION"
          subtitle="Permanent and present mailing addresses synced securely"
        >
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">ADDRESS FIELDS</span>
            {!editingSection ? (
              <button
                type="button"
                onClick={(e) => startEditing('address', e)}
                className="flex items-center gap-1 text-[#0B3B8C] hover:text-blue-700 font-bold text-xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT</span>
              </button>
            ) : null}
          </div>

          {editingSection === 'address' ? (
            <form onSubmit={(e) => saveSection('address', e)} className="space-y-4 text-xs">
              <span className="font-bold text-slate-800 block">A. PERMANENT ADDRESS</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField label="LANDMARK" value={editBuffer.permanentLandmark || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentLandmark: val })} />
                <InputField label="PANCHAYAT (GP) / WARD NO" value={editBuffer.permanentPanchayat || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentPanchayat: val })} />
                <InputField label="POST OFFICE NAME" value={editBuffer.permanentPostOffice || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentPostOffice: val })} />
                <InputField label="POLICE STATION" value={editBuffer.permanentPoliceStation || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentPoliceStation: val })} />
                <InputField label="BLOCK / ULB NAME" value={editBuffer.permanentBlockUlb || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentBlockUlb: val })} />
                <InputField label="TEHSIL NAME" value={editBuffer.permanentTehsil || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentTehsil: val })} />
                <InputField label="DISTRICT" value={editBuffer.permanentDistrict || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentDistrict: val })} />
                <InputField label="STATE" value={editBuffer.permanentState || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentState: val })} />
                <InputField label="PIN CODE" value={editBuffer.permanentPincode || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentPincode: val })} />
                <InputField label="COUNTRY" value={editBuffer.permanentCountry || ''} onChange={(val) => setEditBuffer({ ...editBuffer, permanentCountry: val })} />
              </div>

              <div className="pt-2">
                <span className="font-bold text-slate-800 block">B. PRESENT ADDRESS</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-2">
                  <InputField label="LANDMARK" value={editBuffer.landmark || ''} onChange={(val) => setEditBuffer({ ...editBuffer, landmark: val })} />
                  <InputField label="PANCHAYAT (GP) / WARD NO" value={editBuffer.panchayat || ''} onChange={(val) => setEditBuffer({ ...editBuffer, panchayat: val })} />
                  <InputField label="POST OFFICE NAME" value={editBuffer.postOffice || ''} onChange={(val) => setEditBuffer({ ...editBuffer, postOffice: val })} />
                  <InputField label="POLICE STATION" value={editBuffer.policeStation || ''} onChange={(val) => setEditBuffer({ ...editBuffer, policeStation: val })} />
                  <InputField label="BLOCK / ULB NAME" value={editBuffer.blockUlb || ''} onChange={(val) => setEditBuffer({ ...editBuffer, blockUlb: val })} />
                  <InputField label="TEHSIL NAME" value={editBuffer.tehsil || ''} onChange={(val) => setEditBuffer({ ...editBuffer, tehsil: val })} />
                  <InputField label="DISTRICT" value={editBuffer.district || ''} onChange={(val) => setEditBuffer({ ...editBuffer, district: val })} />
                  <InputField label="STATE" value={editBuffer.state || ''} onChange={(val) => setEditBuffer({ ...editBuffer, state: val })} />
                  <InputField label="PIN CODE" value={editBuffer.pincode || ''} onChange={(val) => setEditBuffer({ ...editBuffer, pincode: val })} />
                  <InputField label="COUNTRY" value={editBuffer.country || ''} onChange={(val) => setEditBuffer({ ...editBuffer, country: val })} />
                </div>
              </div>

              <FormButtons onCancel={cancelEditing} />
            </form>
          ) : (
            <div className="space-y-4 text-xs pt-1">
              {/* PERMANENT ADDRESS */}
              <div className="space-y-2.5">
                <span className="font-bold text-slate-800 block text-[11px]">A. PERMANENT ADDRESS</span>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                  <DisplayField label="LANDMARK" value={profileData.permanentLandmark || 'Govt hospital chc Kinjirkela'} />
                  <DisplayField label="PANCHAYAT (GP) / WARD NO" value={profileData.permanentPanchayat || 'Kinjirkela'} />
                  <DisplayField label="POST OFFICE NAME" value={profileData.permanentPostOffice || 'Kinjirkela'} />
                  <DisplayField label="POLICE STATION" value={profileData.permanentPoliceStation || 'Kinjirkela'} />
                  <DisplayField label="BLOCK / ULB NAME" value={profileData.permanentBlockUlb} />
                  <DisplayField label="TEHSIL NAME" value={profileData.permanentTehsil || 'Balisankara'} />
                  <DisplayField label="DISTRICT" value={profileData.permanentDistrict || 'Sundargarh'} />
                  <DisplayField label="STATE" value={profileData.permanentState || 'Odisha'} />
                  <DisplayField label="PIN CODE" value={profileData.permanentPincode || '770015'} />
                  <DisplayField label="COUNTRY" value={profileData.permanentCountry} />
                </div>
              </div>

              {/* Mirror Checkbox */}
              <div className="p-3 bg-white border border-slate-200 rounded-xl flex items-center gap-2 text-slate-700 text-[11px] font-medium shadow-2xs">
                <input type="checkbox" readOnly checked className="w-4 h-4 rounded border-slate-300 accent-[#0B3B8C]" />
                <span>Same as Permanent Address (Mirrors details automatically)</span>
              </div>

              {/* PRESENT ADDRESS */}
              <div className="space-y-2.5 pt-1">
                <span className="font-bold text-slate-800 block text-[11px]">B. PRESENT ADDRESS</span>
                <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                  <DisplayField label="LANDMARK" value={profileData.landmark || 'Govt hospital chc Kinjirkela'} />
                  <DisplayField label="PANCHAYAT (GP) / WARD NO" value={profileData.panchayat || 'Kinjirkela'} />
                  <DisplayField label="POST OFFICE NAME" value={profileData.postOffice || 'Kinjirkela'} />
                  <DisplayField label="POLICE STATION" value={profileData.policeStation || 'Kinjirkela'} />
                  <DisplayField label="BLOCK / ULB NAME" value={profileData.blockUlb} />
                  <DisplayField label="TEHSIL NAME" value={profileData.tehsil || 'Balisankara'} />
                  <DisplayField label="DISTRICT" value={profileData.district || 'Sundargarh'} />
                  <DisplayField label="STATE" value={profileData.state || 'Odisha'} />
                  <DisplayField label="PIN CODE" value={profileData.pincode || '770015'} />
                  <DisplayField label="COUNTRY" value={profileData.country} />
                </div>
              </div>
            </div>
          )}
        </AccordionCard>

        {/* SECTION 3: EDUCATION DETAILS */}
        <AccordionCard
          isOpen={openSections.education}
          onToggle={() => toggleSection('education')}
          icon={<GraduationCap className="w-5 h-5 text-purple-700" />}
          iconBg="bg-purple-50 border-purple-200 text-purple-700"
          title="3. EDUCATION DETAILS"
          subtitle="Three levels: 10th Standard, 12th Standard, and Graduation"
        >
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">ACADEMIC RECORDS</span>
            {!editingSection ? (
              <button
                type="button"
                onClick={(e) => startEditing('education', e)}
                className="flex items-center gap-1 text-[#0B3B8C] hover:text-blue-700 font-bold text-xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT</span>
              </button>
            ) : null}
          </div>

          <div className="space-y-4 text-xs pt-1">
            {/* 10TH STANDARD MARKSHEET */}
            <div className="p-3.5 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">10TH STANDARD MARKSHEET</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <DisplayField label="STUDENT NAME" value={profileData.tenthStudentName} />
                <DisplayField label="FATHER'S NAME" value={profileData.tenthFatherName} />
                <DisplayField label="MOTHER'S NAME" value={profileData.tenthMotherName} />
                <DisplayField label="DATE OF BIRTH" value={profileData.tenthDob} />
                <DisplayField label="ROLL NUMBER" value={profileData.tenthRollNumber} />
                <DisplayField label="BOARD NAME (E.G. BSE, CBSE)" value={profileData.tenthBoardName} />
                <DisplayField label="SCHOOL NAME" value={profileData.tenthSchoolName} />
                <DisplayField label="YEAR OF PASSING" value={profileData.tenthPassingYear} />
                <DisplayField label="TOTAL MARKS" value={profileData.tenthTotalMarks} />
                <DisplayField label="OBTAINED MARKS" value={profileData.tenthObtainedMarks} />
                <DisplayField label="SECURED MARKS" value={profileData.tenthSecuredMarks} />
                <DisplayField label="PERCENTAGE (%)" value={profileData.tenthPercentage} />
              </div>
            </div>

            {/* 10TH STANDARD PASSING CERTIFICATE */}
            <div className="p-3.5 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">10TH STANDARD PASSING CERTIFICATE</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <DisplayField label="CERTIFICATE NUMBER" value={profileData.tenthCertNumber} />
              </div>
            </div>

            {/* 12TH STANDARD MARKSHEET */}
            <div className="p-3.5 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">12TH STANDARD MARKSHEET</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <DisplayField label="ROLL NUMBER" value={profileData.twelfthRollNumber} />
                <DisplayField label="REGISTRATION NUMBER" value={profileData.twelfthRegNumber} />
                <DisplayField label="COUNCIL / BOARD NAME (E.G. CHSE, CBSE)" value={profileData.twelfthCouncilBoard} />
                <DisplayField label="SCHOOL / COLLEGE NAME" value={profileData.twelfthSchoolCollegeName} />
                <DisplayField label="STREAM" value={profileData.twelfthStream || 'Science'} />
                <DisplayField label="YEAR OF PASSING" value={profileData.twelfthPassingYear} />
                <DisplayField label="TOTAL MARKS" value={profileData.twelfthTotalMarks} />
                <DisplayField label="OBTAINED MARKS" value={profileData.twelfthObtainedMarks} />
                <DisplayField label="SECURED MARKS" value={profileData.twelfthSecuredMarks} />
                <DisplayField label="PERCENTAGE (%)" value={profileData.twelfthPercentage} />
              </div>
            </div>

            {/* 12TH STANDARD PASSING CERTIFICATE */}
            <div className="p-3.5 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">12TH STANDARD PASSING CERTIFICATE</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <DisplayField label="CERTIFICATE NUMBER" value={profileData.twelfthCertNumber} />
              </div>
            </div>

            {/* DEGREE / SEMESTER MARKSHEET */}
            <div className="p-3.5 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">+3 SEMESTER MARKSHEET / DEGREE MARKSHEET</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <DisplayField label="COLLEGE NAME" value={profileData.degreeCollegeName} />
                <DisplayField label="UNIVERSITY NAME" value={profileData.degreeUniversityName} />
                <DisplayField label="COURSE / DEGREE NAME (E.G. B.TECH, B.SC)" value={profileData.degreeCourseName} />
                <DisplayField label="SEMESTER NUMBER" value={profileData.degreeSemesterNumber} />
                <DisplayField label="ROLL NUMBER" value={profileData.degreeRollNumber} />
                <DisplayField label="REGISTRATION NUMBER" value={profileData.degreeRegNumber} />
                <DisplayField label="SGPA / CGPA OBTAINED" value={profileData.degreeSgpaCgpa} />
                <DisplayField label="EQUIVALENT PERCENTAGE (%)" value={profileData.degreeEquivalentPercentage} />
                <DisplayField label="YEAR OF PASSING" value={profileData.degreePassingYear} />
              </div>
            </div>

            {/* GRADUATION / DEGREE CERTIFICATE */}
            <div className="p-3.5 sm:p-4 bg-white border border-slate-200 rounded-xl space-y-2.5 shadow-2xs">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
                <span className="font-bold text-slate-800 text-[11px] uppercase tracking-wide">GRADUATION / DEGREE CERTIFICATE</span>
              </div>
              <div className="grid grid-cols-2 gap-y-3 gap-x-4">
                <DisplayField label="CERTIFICATE NUMBER" value={profileData.degreeCertNumber} />
              </div>
            </div>
          </div>
        </AccordionCard>

        {/* SECTION 4: BANK DETAILS */}
        <AccordionCard
          isOpen={openSections.bank}
          onToggle={() => toggleSection('bank')}
          icon={<Building2 className="w-5 h-5 text-amber-700" />}
          iconBg="bg-amber-50 border-amber-200 text-amber-700"
          title="4. BANK DETAILS"
          subtitle="Verified bank accounts, IFSC auto branch codes, and UPI aliases"
        >
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">ACCOUNT LOCKER</span>
            {!editingSection ? (
              <button
                type="button"
                onClick={(e) => startEditing('bank', e)}
                className="flex items-center gap-1 text-[#0B3B8C] hover:text-blue-700 font-bold text-xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs pt-1">
            <DisplayField label="IFSC CODE (11 ALPHANUMERIC CHARACTERS)" value={profileData.bankIfsc} />
            <DisplayField label="ACCOUNT HOLDER NAME" value={profileData.bankAccountHolderName} />
            <DisplayField label="BANK NAME" value={profileData.bankName} />
            <DisplayField label="BRANCH NAME" value={profileData.bankBranch} />
            <DisplayField label="ACCOUNT NUMBER" value={profileData.bankAccountNumber} />
            <DisplayField label="CONFIRM ACCOUNT NUMBER" value={profileData.confirmBankAccountNumber} />
          </div>
        </AccordionCard>

        {/* SECTION 5: FAMILY INFORMATION */}
        <AccordionCard
          isOpen={openSections.family}
          onToggle={() => toggleSection('family')}
          icon={<Users className="w-5 h-5 text-indigo-700" />}
          iconBg="bg-indigo-50 border-indigo-200 text-indigo-700"
          title="5. FAMILY INFORMATION"
          subtitle="Marital status connections and auto income declarations"
        >
          <div className="flex items-center justify-between pb-1">
            <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">FAMILY RECORDS</span>
            {!editingSection ? (
              <button
                type="button"
                onClick={(e) => startEditing('family', e)}
                className="flex items-center gap-1 text-[#0B3B8C] hover:text-blue-700 font-bold text-xs cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>EDIT</span>
              </button>
            ) : null}
          </div>

          <div className="grid grid-cols-2 gap-y-3.5 gap-x-4 text-xs pt-1">
            <DisplayField label="NUMBER OF CHILDREN" value={profileData.numberOfChildren || '0'} />
            <div>
              <span className="text-slate-500 font-semibold block text-[10px] tracking-wider uppercase">DECLARED FAMILY INCOME (₹ / YEAR)</span>
              <div className="mt-1 flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-800 w-fit font-mono font-bold text-[11px]">
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>SYNCED</span>
              </div>
            </div>
          </div>
        </AccordionCard>

        {/* SECTION 6: OTHER CERTIFICATES */}
        <AccordionCard
          isOpen={openSections.otherCertificates}
          onToggle={() => toggleSection('otherCertificates')}
          icon={<Award className="w-5 h-5 text-[#0B3B8C]" />}
          iconBg="bg-blue-50 border-blue-200 text-[#0B3B8C]"
          title="6. OTHER CERTIFICATES"
          subtitle="Manage and extract official government certificates and credentials"
        >
          {/* BANNER */}
          <div className="p-3 bg-blue-50/80 border border-blue-200 rounded-xl space-y-1.5">
            <div className="flex items-center gap-2 text-[#0B3B8C] font-extrabold text-[11px] tracking-wider uppercase">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span>DYNAMIC OCR SYNCHRONIZATION</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed font-normal">
              To scan, upload, replace or delete certificates, please navigate to the{' '}
              <span className="text-[#0B3B8C] font-semibold underline cursor-pointer">My Documents</span> vault. Any extracted values will automatically sync here, while manual edits saved below will remain permanently preserved.
            </p>
          </div>

          {/* CERTIFICATE CARDS */}
          <div className="space-y-3 pt-1">
            {[
              { id: 'income', title: 'INCOME CERTIFICATE', icon: FileText },
              { id: 'caste', title: 'CASTE CERTIFICATE', icon: ShieldCheck },
              { id: 'residence', title: 'RESIDENCE CERTIFICATE', icon: MapPin },
              { id: 'handicap', title: 'HANDICAP CERTIFICATE (PWD)', icon: Award },
              { id: 'bank_passbook', title: 'BANK PASSBOOK', icon: Building2 },
            ].map((cert) => (
              <div key={cert.id} className="p-4 bg-white border border-slate-200 rounded-2xl space-y-3 shadow-2xs">
                <div className="flex items-center gap-2 text-slate-800 font-bold text-xs uppercase tracking-wide">
                  <cert.icon className="w-4 h-4 text-[#0B3B8C]" />
                  <span>{cert.title}</span>
                </div>

                <div className="p-4 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center text-center space-y-1 bg-slate-50/70">
                  <FileText className="w-6 h-6 text-slate-400 mb-1" />
                  <span className="text-[11px] font-black text-slate-700 uppercase tracking-wider">NO DATA EXTRACTED</span>
                  <p className="text-[10px] text-slate-500">Edit fields manually or upload document for AI scanner auto-fill</p>
                </div>

                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAddCertModal(true)}
                    className="px-4 py-1.5 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-800 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-slate-500" />
                    <span>EDIT MANUALLY</span>
                  </button>
                </div>
              </div>
            ))}

            {/* ADD CUSTOM CERTIFICATE BUTTON */}
            <button
              type="button"
              onClick={() => setShowAddCertModal(true)}
              className="w-full py-3 border border-dashed border-slate-300 hover:border-[#0B3B8C] rounded-2xl bg-white text-slate-700 font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer hover:text-[#0B3B8C]"
            >
              <Plus className="w-4 h-4 text-[#0B3B8C]" />
              <span>ADD CUSTOM CERTIFICATE TYPE</span>
            </button>
          </div>
        </AccordionCard>
      </div>

      {/* MODAL: ADD MANUAL CERTIFICATE */}
      {showAddCertModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl p-5 shadow-2xl space-y-4 text-slate-800"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Award className="w-4 h-4 text-amber-500" />
                <span>Add Certificate Details</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCertModal(false)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddCertificate} className="space-y-3 text-xs">
              <InputField
                label="Certificate Name *"
                placeholder="e.g. Income Certificate"
                value={newCert.name || ''}
                onChange={(val) => setNewCert({ ...newCert, name: val })}
              />
              <InputField
                label="Certificate Number *"
                placeholder="e.g. INC/2024/8812"
                value={newCert.number || ''}
                onChange={(val) => setNewCert({ ...newCert, number: val })}
              />
              <InputField
                label="Issuing Authority"
                placeholder="e.g. Tehsildar"
                value={newCert.issuingAuthority || ''}
                onChange={(val) => setNewCert({ ...newCert, issuingAuthority: val })}
              />
              <InputField
                label="Issue Date"
                placeholder="DD/MM/YYYY"
                value={newCert.issueDate || ''}
                onChange={(val) => setNewCert({ ...newCert, issueDate: val })}
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddCertModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl cursor-pointer hover:bg-slate-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0B3B8C] hover:bg-blue-700 text-white font-bold rounded-xl cursor-pointer"
                >
                  Save Certificate
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* FULL SCREEN PREVIEW MEDIA MODAL */}
      {previewMediaModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-5 shadow-2xl space-y-4 text-slate-800"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Maximize2 className="w-4 h-4 text-[#0B3B8C]" />
                <span>{previewMediaModal.title}</span>
              </h3>
              <button
                type="button"
                onClick={() => setPreviewMediaModal(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="w-full h-72 border border-slate-200 rounded-xl bg-slate-50 flex items-center justify-center p-2 overflow-hidden relative">
              <img
                src={previewMediaModal.url}
                alt={previewMediaModal.title}
                className="max-h-full max-w-full object-contain"
                style={{ transform: `rotate(${previewMediaModal.rotation}deg)` }}
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={(e) => handleRotateMedia(previewMediaModal.field, e)}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#0B3B8C]" />
                <span>Rotate 90°</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewMediaModal(null)}
                className="px-4 py-1.5 bg-[#0B3B8C] hover:bg-blue-700 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

/* REUSABLE ACCORDION CARD */
interface AccordionCardProps {
  isOpen: boolean;
  onToggle: () => void;
  icon: React.ReactNode;
  iconBg: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

const AccordionCard: React.FC<AccordionCardProps> = ({
  isOpen,
  onToggle,
  icon,
  iconBg,
  title,
  subtitle,
  children,
}) => {
  return (
    <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs transition-all">
      <div
        onClick={onToggle}
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50/80 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl border ${iconBg} flex items-center justify-center shrink-0`}>
            {icon}
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-900 tracking-wide">{title}</h3>
            <p className="text-[11px] text-slate-500 font-medium">{subtitle}</p>
          </div>
        </div>

        <div className="p-1 text-slate-400">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <div className="p-4 border-t border-slate-200/80 bg-slate-50/40 space-y-3.5">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

/* REUSABLE INPUT & DISPLAY FIELD HELPERS */
const InputField: React.FC<{
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}> = ({ label, value, onChange, placeholder }) => (
  <div>
    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">{label}</label>
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 focus:border-[#0B3B8C] focus:ring-2 focus:ring-blue-100 rounded-xl text-slate-900 font-medium focus:outline-hidden text-xs transition-all shadow-2xs"
    />
  </div>
);

const SelectField: React.FC<{
  label: string;
  options: string[];
  value: string;
  onChange: (val: string) => void;
}> = ({ label, options, value, onChange }) => (
  <div>
    <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase tracking-wider">{label}</label>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2 bg-slate-50 focus:bg-white border border-slate-300 focus:border-[#0B3B8C] focus:ring-2 focus:ring-blue-100 rounded-xl text-slate-900 font-medium focus:outline-hidden text-xs transition-all shadow-2xs"
    >
      <option value="">Select Option</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </div>
);

const DisplayField: React.FC<{ label: string; value?: string }> = ({ label, value }) => (
  <div>
    <span className="text-slate-500 font-semibold block text-[10px] tracking-wider uppercase">{label}</span>
    <span className="font-bold text-slate-800 block mt-0.5 text-xs">
      {value && String(value).trim() ? value : '—'}
    </span>
  </div>
);

const FormButtons: React.FC<{ onCancel: () => void }> = ({ onCancel }) => (
  <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
    <button
      type="button"
      onClick={onCancel}
      className="px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs cursor-pointer"
    >
      Cancel
    </button>
    <button
      type="submit"
      className="px-4 py-1.5 bg-[#0B3B8C] hover:bg-blue-700 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-sm"
    >
      <Save className="w-3.5 h-3.5" />
      <span>Save Changes</span>
    </button>
  </div>
);
