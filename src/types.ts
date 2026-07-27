export type PortalRoute = 'citizen-login' | 'admin-login' | 'maintenance-login' | 'dashboard' | 'admin-dashboard';

export type UserRole = 'citizen' | 'admin' | 'maintenance';

export type DashboardTab = 'home' | 'documents' | 'services' | 'notifications' | 'profile';

export interface OtherCertificate {
  id: string;
  name: string;
  number: string;
  issuingAuthority?: string;
  issueDate?: string;
}

export interface UserProfile {
  name: string;
  email: string;
  mobile: string;
  aadhaarLast4?: string;
  aadhaarNumber?: string;
  panNumber?: string;
  gender?: string;
  dob?: string;
  category?: string;
  maritalStatus?: string;

  // Extended Personal
  bloodGroup?: string;
  nationality?: string;
  religion?: string;
  alternateMobile?: string;
  fatherName?: string;
  fatherOccupation?: string;
  motherName?: string;
  motherOccupation?: string;
  disabilityStatus?: string;

  // Present Address
  address?: string;
  landmark?: string;
  panchayat?: string;
  postOffice?: string;
  policeStation?: string;
  blockUlb?: string;
  tehsil?: string;
  district?: string;
  state?: string;
  pincode?: string;
  country?: string;

  // Permanent Address
  permanentAddress?: string;
  permanentLandmark?: string;
  permanentPanchayat?: string;
  permanentPostOffice?: string;
  permanentPoliceStation?: string;
  permanentBlockUlb?: string;
  permanentTehsil?: string;
  permanentDistrict?: string;
  permanentState?: string;
  permanentPincode?: string;
  permanentCountry?: string;
  sameAsPermanent?: boolean;

  // Education Details
  qualification?: string;
  university?: string;
  passingYear?: string;
  tenthBoard?: string;
  tenthPercentage?: string;
  twelfthBoard?: string;
  twelfthPercentage?: string;
  graduationDegree?: string;
  graduationPercentage?: string;

  // 10th Standard Marksheet & Cert
  tenthStudentName?: string;
  tenthFatherName?: string;
  tenthMotherName?: string;
  tenthDob?: string;
  tenthRollNumber?: string;
  tenthBoardName?: string;
  tenthSchoolName?: string;
  tenthPassingYear?: string;
  tenthTotalMarks?: string;
  tenthObtainedMarks?: string;
  tenthSecuredMarks?: string;
  tenthCertNumber?: string;

  // 12th Standard Marksheet & Cert
  twelfthRollNumber?: string;
  twelfthRegNumber?: string;
  twelfthCouncilBoard?: string;
  twelfthSchoolCollegeName?: string;
  twelfthStream?: string;
  twelfthPassingYear?: string;
  twelfthTotalMarks?: string;
  twelfthObtainedMarks?: string;
  twelfthSecuredMarks?: string;
  twelfthCertNumber?: string;

  // Degree / Semester Marksheet & Cert
  degreeCollegeName?: string;
  degreeUniversityName?: string;
  degreeCourseName?: string;
  degreeSemesterNumber?: string;
  degreeRollNumber?: string;
  degreeRegNumber?: string;
  degreeSgpaCgpa?: string;
  degreeEquivalentPercentage?: string;
  degreePassingYear?: string;
  degreeCertNumber?: string;

  // Bank Details
  bankIfsc?: string;
  bankAccountHolderName?: string;
  bankName?: string;
  bankBranch?: string;
  bankAccountNumber?: string;
  confirmBankAccountNumber?: string;

  // Family
  guardianName?: string;
  familyOccupation?: string;
  spouseName?: string;
  annualIncome?: string;
  numberOfChildren?: string;
  declaredFamilyIncome?: string;

  // Government Records
  rationCardNumber?: string;
  domicileCertNumber?: string;
  laborCardNumber?: string;
  drivingLicenseNumber?: string;
  voterIdNumber?: string;
  passportNumber?: string;

  // Media / Documents
  photoUrl?: string;
  signatureUrl?: string;
  thumbImpressionUrl?: string;

  // Manual Certificates
  otherCertificates?: OtherCertificate[];
}

export interface LoginFormState {
  usernameOrEmail: string;
  password: string;
  rememberMe: boolean;
}

export interface SupportTicketForm {
  name: string;
  email: string;
  issueType: string;
  message: string;
}
