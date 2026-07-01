export type DocumentStatus = 'pending' | 'in_progress' | 'completed';
export type DocumentPriority = 'very_urgent' | 'urgent' | 'normal';

export interface IncomingDocument {
  id: string;
  bookNo: string;
  sender: string;
  receivedDate: string;
  subject: string;
  status: DocumentStatus;
  priority: DocumentPriority;
  assignedTo?: string;
  description?: string;
  filePath?: string;
  year?: string;
  unit?: 'it' | 'structure' | 'study_in_iraq';
}

export type OutgoingStatus = 'draft' | 'pending_approval' | 'sent';

export interface OutgoingDocument {
  id: string;
  bookNo: string;
  recipient: string;
  sentDate: string;
  subject: string;
  status: OutgoingStatus;
  description?: string;
  filePath?: string;
  year?: string;
  unit?: 'it' | 'structure' | 'study_in_iraq';
}

export type StudentBranch = 'scientific' | 'literary' | 'biology' | 'applied' | 'vocational';
export type StudentShift = 'morning' | 'evening';
export type StudentStatus = 'accepted' | 'pending' | 'rejected';

export interface StudentRegistration {
  id: string;
  name: string;
  examRollNo: string;
  gpa: number;
  branch: StudentBranch;
  email: string;
  phone: string;
  shift: StudentShift;
  status: StudentStatus;
  registrationDate: string;
  notes?: string;
  username?: string;
  password?: string;
  phoneSecondary?: string;
  registrationCode?: string;
  department?: string;
}

export interface AccreditationStandard {
  id: number;
  title: string;
  titleAr: string;
  weight: number; // e.g. 10 for 10%
  progress: number; // e.g. 75 for 75%
  status: 'satisfied' | 'partially_satisfied' | 'not_satisfied';
  requirements: string[];
  evidenceFiles: { id: string; name: string; date: string }[];
}

export type FacultyRank = 'professor' | 'assistant_professor' | 'lecturer' | 'assistant_lecturer';

export interface StaffMember {
  id: string;
  name: string;
  title: string;
  specialty: string;
  email: string;
  phone: string;
  scientificRank: FacultyRank;
  publicationsCount: number;
  hireDate: string;
  imageUrl?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  date: string;
  category: string;
  imageUrl?: string;
  facebookUrl?: string;
  instagramUrl?: string;
}

export interface SiteSettings {
  portalTitle: string;
  deptName: string;
  deanName: string;
  academicYear: string;
  isActiveRegistration: boolean;
  themeColor: string;
  logoUrl?: string;
  bannerUrl?: string;
  bannerOpacity?: number;
  isBannerAnimated?: boolean;
  textColorPrimary?: string;
  textColorHeaders?: string;
  textColorAccent?: string;
  socialWebsite?: string;
  socialFacebook?: string;
  socialInstagram?: string;
  socialLinkedin?: string;
  socialWhatsapp?: string;
  socialYoutube?: string;
  socialTelegram?: string;
  footerEmail?: string;
  footerAddress?: string;
  footerMapUrl?: string;
  footerAboutText?: string;
  pageCustomizations?: Record<string, { 
    name?: string; 
    title?: string; 
    subtitle?: string; 
    description?: string; 
    displayLocation?: 'all' | 'sidebar' | 'header' | 'footer' | 'none';
    sortOrder?: number;
    titleColor?: string;
    descriptionColor?: string;
  }>;
  customQuickLinks?: { id: string; title: string; url: string; }[];
  visionText?: string;
  missionText?: string;
  objectivesData?: { id: string; title: string; desc: string; }[];
  divisionTasksData?: { id: string; title: string; desc: string; }[];
  quickLinksData?: {
    id: string;
    title: string;
    description: string;
    tag?: string;
    buttonText?: string;
  }[];
  siteBgUrl?: string;
  siteBgOpacity?: number;
  footerBgUrl?: string;
  footerBgOpacity?: number;
  videoBgUrl?: string;
  videoBgOpacity?: number;
  isVideoBgEnabled?: boolean;
  customPages?: any[];
  statsCurrentStudents?: number;
  statsGraduates?: number;
  statsTechAdmin?: number;
  statsTeachers?: number;
  statsSectionTitle?: string;
  statsSectionSubtitle?: string;
  statsCurrentStudentsLabel?: string;
  statsCurrentStudentsDesc?: string;
  statsGraduatesLabel?: string;
  statsGraduatesDesc?: string;
  statsTechAdminLabel?: string;
  statsTechAdminDesc?: string;
  statsTeachersLabel?: string;
  statsTeachersDesc?: string;
  loginRightTitle?: string;
  loginRightSubtitle?: string;
  loginRightQuote?: string;
  loginRightCite?: string;
  loginRightBgUrl?: string;
  loginRightBgOpacity?: number;
  loginLogoType?: 'text' | 'image';
  loginLogoText?: string;
  loginLogoUrl?: string;
  loginLogoSize?: number;
  sidebarLogoSize?: number;
  dashboardLogoSize?: number;
  hideLogoBackgrounds?: boolean;
  loginLeftTitle?: string;
  loginLeftDesc?: string;
  loginGoogleBtnText?: string;
  loginDirectLabel?: string;
  loginFooterText?: string;
  servicesPageTitle?: string;
  servicesPageDesc?: string;
  isSoundEnabled?: boolean;
  isNeonEnabled?: boolean;
  committeeTasksPdfUrl?: string;

  // Custom "About College" Page Settings
  aboutHeroTag?: string;
  aboutHeroTitle?: string;
  aboutHeroDesc?: string;
  aboutIntroTitle?: string;
  aboutIntroText1?: string;
  aboutIntroText2?: string;
  aboutAnniversaryTag?: string;
  aboutAnniversaryTitle?: string;
  aboutAnniversaryDate?: string;
  aboutAnniversaryDesc?: string;
  aboutLocationTag?: string;
  aboutLocationTitle?: string;
  aboutLocationText?: string;
  aboutLocationDesc?: string;
  aboutVisionTag?: string;
  aboutVisionTitle?: string;
  aboutVisionText?: string;
  aboutVisionNote?: string;
  aboutMissionTag?: string;
  aboutMissionTitle?: string;
  aboutMissionText?: string;
  aboutMissionNote?: string;
  aboutObjectivesTitle?: string;
  aboutObjectivesSubtitle?: string;
  aboutObjectivesList?: string[];
  aboutTimelineTitle?: string;
  aboutTimelineSubtitle?: string;
  aboutDepartmentsList?: { id: string; year: string; name: string; logoUrl?: string; }[];
  minRegistrationGpa?: number;
  registrationClosedMsg?: string;
  registrationInstructions?: string;
  registrationPageTitle?: string;
  registrationPageDesc?: string;
  registrationTitleColor?: string;
  registrationDescColor?: string;
  registrationAdmins?: RegistrationAdmin[];
}

export interface RegistrationAdmin {
  id: string;
  name: string;
  username: string;
  password: string;
  permissions: {
    editStatus: boolean;
    deleteRegistration: boolean;
    exportData: boolean;
    viewRegistry: boolean;
  };
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  date: string;
  isRead: boolean;
  type: 'info' | 'warning' | 'success';
}

export interface SupportTicket {
  id: string;
  requesterName: string;
  role: 'student' | 'staff';
  type: string;
  subject: string;
  description: string;
  date: string;
  status: 'pending' | 'in_progress' | 'resolved';
}

export interface Supervisor {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: 'primary_admin' | 'supervisor' | 'assistant';
  status: 'active' | 'suspended';
  permissions: {
    manageDocuments: boolean;
    manageStudents: boolean;
    manageStaff: boolean;
    manageSettings: boolean;
    manageSupervisors: boolean;
  };
  addedDate: string;
  password?: string;
}

