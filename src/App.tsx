import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate, useLocation } from 'react-router-dom';
import { getAllPages, getPageByPath } from './utils/routeManager';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { useLanguage } from './context/LanguageContext';
import { DocumentWorkflowView } from './components/DocumentWorkflowView';
import { StudentRegistrationView } from './components/StudentRegistrationView';
import { AccreditationView } from './components/AccreditationView';
import { StaffView } from './components/StaffView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { ServicesView } from './components/ServicesView';
import { SiteSettingsView } from './components/SiteSettingsView';
import { LoginView } from './components/LoginView';
import { VisionView } from './components/VisionView';
import { AboutView } from './components/AboutView';
import { ContactUsView } from './components/ContactUsView';
import { DivisionTasksView } from './components/DivisionTasksView';
import { DivisionUnitsView } from './components/DivisionUnitsView';
import { SupervisorsView } from './components/SupervisorsView';
import { AnnouncementDetailView } from './components/AnnouncementDetailView';
import { VisualAtmosphere } from './components/VisualAtmosphere';
import { BeautifulCustomContentView } from './components/BeautifulCustomContentView';
import { AdminAICopilot } from './components/AdminAICopilot';
import { playMenuClickSound, playTransitionSound } from './utils/sound';

// Imports types & initial data
import { 
  SiteSettings, 
  IncomingDocument, 
  OutgoingDocument, 
  StudentRegistration, 
  AccreditationStandard, 
  StaffMember, 
  Announcement, 
  SystemNotification,
  SupportTicket,
  DocumentStatus,
  OutgoingStatus,
  StudentStatus,
  Supervisor
} from './types';

import { 
  initialSettings, 
  initialIncomingDocuments, 
  initialOutgoingDocuments, 
  initialStudents, 
  initialAccreditationStandards, 
  initialStaff, 
  initialAnnouncements, 
  initialNotifications,
  initialTickets,
  initialSupervisors
} from './data';

import { 
  db,
  seedCollectionIfEmpty,
  seedSettingsIfEmpty,
  checkSettingsExist,
  saveSiteSettings,
  saveDocument,
  deleteDocument,
  resetDatabaseToFactory
} from './firebase';
import { collection, doc, onSnapshot } from 'firebase/firestore';

import { 
  Search, 
  FileText, 
  GraduationCap, 
  Users, 
  Megaphone, 
  Mail, 
  Award, 
  ChevronRight,
  MapPin,
  Clock,
  Printer,
  Sparkles,
  Undo2,
  Check,
  Box,
  Layers,
  RefreshCw,
  Facebook,
  Instagram,
  Youtube,
  Linkedin,
  MessageSquare,
  Send,
  Globe,
  ArrowUp
} from 'lucide-react';

export default function App() {
  const { lang, t, dir } = useLanguage();
  // Mobile drawer trigger
  const [sidebarOpen, setSidebarOpen] = useState(false);
  
  // Page state: 'dashboard' | 'incoming' | 'outgoing' | 'student-registration' | 'accreditation' | 'staff' | 'announcements' | 'services' | 'vision' | 'settings' | 'login' | 'search'
  const [activePage, setActivePage] = useState<string>('dashboard');

  const navigate = useNavigate();
  const location = useLocation();

  // Unified route navigation handler
  const handleNavigate = (pageId: string) => {
    playMenuClickSound();
    const allPages = getAllPages();
    const page = allPages.find(p => p.id === pageId);
    if (page) {
      navigate(page.slug);
    } else {
      navigate('/home');
    }
  };

  const handleQuickLinkClick = (url: string) => {
    playMenuClickSound();
    if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('/')) {
      if (url.startsWith('/')) {
        navigate(url);
      } else {
        window.open(url, '_blank');
      }
    } else {
      handleNavigate(url);
    }
  };

  // Sync route on pathname changes (handles fresh renders & back/forward clicks)
  useEffect(() => {
    const page = getPageByPath(location.pathname);
    if (page) {
      if (activePage !== page.id) {
        setActivePage(page.id);
        playTransitionSound();
      }
    } else {
      const isRoot = location.pathname === '/' || location.pathname === '';
      if (isRoot) {
        navigate('/home', { replace: true });
      } else {
        if (activePage !== '404') {
          setActivePage('404');
          playTransitionSound();
        }
      }
    }
  }, [location.pathname]);
  
  // Global search triggers
  const [searchQuery, setSearchQuery] = useState('');

  // Domain states with fallback to localStorage
  const [settings, setSettings] = useState<SiteSettings>(() => {
    const local = localStorage.getItem('huda_settings');
    return local ? JSON.parse(local) : initialSettings;
  });

  const [incomingDocs, setIncomingDocs] = useState<IncomingDocument[]>(() => {
    const local = localStorage.getItem('huda_incoming');
    return local ? JSON.parse(local) : initialIncomingDocuments;
  });

  const [outgoingDocs, setOutgoingDocs] = useState<OutgoingDocument[]>(() => {
    const local = localStorage.getItem('huda_outgoing');
    return local ? JSON.parse(local) : initialOutgoingDocuments;
  });

  const [students, setStudents] = useState<StudentRegistration[]>(() => {
    const local = localStorage.getItem('huda_students');
    return local ? JSON.parse(local) : initialStudents;
  });

  const [standards, setStandards] = useState<AccreditationStandard[]>(() => {
    const local = localStorage.getItem('huda_standards');
    return local ? JSON.parse(local) : initialAccreditationStandards;
  });

  const [staff, setStaff] = useState<StaffMember[]>(() => {
    const local = localStorage.getItem('huda_staff');
    return local ? JSON.parse(local) : initialStaff;
  });

  const [announcements, setAnnouncements] = useState<Announcement[]>(() => {
    const local = localStorage.getItem('huda_announcements');
    return local ? JSON.parse(local) : initialAnnouncements;
  });

  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(() => {
    const local = localStorage.getItem('huda_selected_announcement');
    if (local) {
      try {
        return JSON.parse(local);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const handleSelectAnnouncement = (ann: Announcement | null) => {
    setSelectedAnnouncement(ann);
    if (ann) {
      localStorage.setItem('huda_selected_announcement', JSON.stringify(ann));
    } else {
      localStorage.removeItem('huda_selected_announcement');
    }
  };

  const [notifications, setNotifications] = useState<SystemNotification[]>(() => {
    const local = localStorage.getItem('huda_notifications');
    return local ? JSON.parse(local) : initialNotifications;
  });

  const [tickets, setTickets] = useState<SupportTicket[]>(() => {
    const local = localStorage.getItem('huda_tickets');
    return local ? JSON.parse(local) : initialTickets;
  });

  const [supervisors, setSupervisors] = useState<Supervisor[]>(() => {
    const local = localStorage.getItem('huda_supervisors');
    return local ? JSON.parse(local) : initialSupervisors;
  });

  const [currentUser, setCurrentUser] = useState<{ email: string; name: string; role: string; permissions: Supervisor['permissions'] } | null>(() => {
    const local = localStorage.getItem('huda_currentUser');
    if (local) {
      try {
        const parsed = JSON.parse(local);
        if (parsed) return parsed;
      } catch (e) {
        // Safe fallback
      }
    }
    return null; // يتوجب تسجيل الدخول يدوياً للتعديل، والافتراضي زائر غير مسجل
  });

  // Sync current user session status only
  useEffect(() => {
    localStorage.setItem('huda_currentUser', JSON.stringify(currentUser));
  }, [currentUser]);

  // Transitions configuration state
  const [transitionType, setTransitionType] = useState<string>(() => {
    return localStorage.getItem('huda_transition_type') || 'standard';
  });

  const changeTransitionType = (type: string) => {
    setTransitionType(type);
    localStorage.setItem('huda_transition_type', type);
  };

  const [showAnimationsPanel, setShowAnimationsPanel] = useState(false);

  // Scroll to Top state & listener (especially for mobile navigation)
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 300) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Scroll to top on every page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const mainEl = document.querySelector('main');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
    document.documentElement.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    document.body.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [activePage]);

  const getTransitionVariants = () => {
    // 3D transition effects are only for logged-in admin/supervisors, visitors fallback to standard 2D transitions
    if (!currentUser) {
      return {
        initial: { opacity: 0, y: 15, filter: 'blur(4px)' },
        animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, y: -15, filter: 'blur(4px)' },
        transition: { duration: 0.28, ease: 'easeOut' }
      };
    }

    switch (transitionType) {
      case 'flip3d':
        return {
          initial: { opacity: 0, rotateY: 75, transformPerspective: 1200, scale: 0.9, z: -150 },
          animate: { opacity: 1, rotateY: 0, transformPerspective: 1200, scale: 1, z: 0 },
          exit: { opacity: 0, rotateY: -75, transformPerspective: 1200, scale: 0.9, z: -150 },
          transition: { duration: 0.5, ease: 'easeOut' }
        };
      case 'rotate3d':
        return {
          initial: { opacity: 0, rotateX: 45, transformPerspective: 1250, y: 80, z: -120 },
          animate: { opacity: 1, rotateX: 0, transformPerspective: 1250, y: 0, z: 0 },
          exit: { opacity: 0, rotateX: -45, transformPerspective: 1250, y: -80, z: -120 },
          transition: { duration: 0.45, ease: 'easeOut' }
        };
      case 'scale3d':
        return {
          initial: { opacity: 0, scale: 0.72, z: -250, transformPerspective: 1100 },
          animate: { opacity: 1, scale: 1, z: 0, transformPerspective: 1100 },
          exit: { opacity: 0, scale: 0.72, z: -250, transformPerspective: 1100 },
          transition: { duration: 0.42, ease: [0.34, 1.3, 0.64, 1] }
        };
      case 'twist3d':
        return {
          initial: { opacity: 0, rotateY: 25, rotateZ: 4, scale: 0.88, z: -100, transformPerspective: 1150 },
          animate: { opacity: 1, rotateY: 0, rotateZ: 0, scale: 1, z: 0, transformPerspective: 1150 },
          exit: { opacity: 0, rotateY: -25, rotateZ: -4, scale: 0.88, z: -100, transformPerspective: 1150 },
          transition: { duration: 0.45, ease: 'easeInOut' }
        };
      case 'standard':
      default:
        return {
          initial: { opacity: 0, y: 15, filter: 'blur(4px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          exit: { opacity: 0, y: -15, filter: 'blur(4px)' },
          transition: { duration: 0.28, ease: 'easeOut' }
        };
    }
  };

  const activeVariants = getTransitionVariants();

  // Seeding Firestore database once at startup if collections are blank
  useEffect(() => {
    const runSeeding = async () => {
      // Perform a robust check on whether settings exist to completely prevent accidental resets / overwrites
      const isInitialized = await checkSettingsExist();
      if (isInitialized) {
        console.log("Database already initialized on Firestore. Skipping initial auto-seeding to protect custom modifications.");
        return;
      }

      console.log("No settings document found. Initializing Firestore with fallback data...");
      await seedSettingsIfEmpty(initialSettings);
      await seedCollectionIfEmpty('incoming', initialIncomingDocuments);
      await seedCollectionIfEmpty('outgoing', initialOutgoingDocuments);
      await seedCollectionIfEmpty('students', initialStudents);
      await seedCollectionIfEmpty('standards', initialAccreditationStandards);
      await seedCollectionIfEmpty('staff', initialStaff);
      await seedCollectionIfEmpty('announcements', initialAnnouncements);
      await seedCollectionIfEmpty('notifications', initialNotifications);
      await seedCollectionIfEmpty('tickets', initialTickets);
      await seedCollectionIfEmpty('supervisors', initialSupervisors);
    };
    runSeeding();
  }, []);

  // Real-time synchronization listeners with Firestore
  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'settings', 'current'), (s) => {
      if (s.exists()) {
        const data = s.data() as SiteSettings;
        setSettings(data);
        localStorage.setItem('huda_settings', JSON.stringify(data));
      }
    });
    return () => unsub();
  }, []);

  // Update Browser Tab Title dynamically
  useEffect(() => {
    document.title = settings?.browserTabTitle || settings?.portalTitle || "بوابة الهدى الإلكترونية - قسم تكنولوجيا المعلومات";
  }, [settings?.browserTabTitle, settings?.portalTitle]);

  // Synchronize neon-active body class based on settings.isNeonEnabled
  useEffect(() => {
    console.log("Neon settings changed:", settings?.isNeonEnabled);
    if (settings?.isNeonEnabled) {
      document.body.classList.add('neon-active');
      document.documentElement.classList.add('neon-active');
    } else {
      document.body.classList.remove('neon-active');
      document.documentElement.classList.remove('neon-active');
    }
  }, [settings?.isNeonEnabled]);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'incoming'), (s) => {
      const list: IncomingDocument[] = [];
      s.forEach(d => list.push(d.data() as IncomingDocument));
      list.sort((a, b) => b.id.localeCompare(a.id));
      setIncomingDocs(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'outgoing'), (s) => {
      const list: OutgoingDocument[] = [];
      s.forEach(d => list.push(d.data() as OutgoingDocument));
      list.sort((a, b) => b.id.localeCompare(a.id));
      setOutgoingDocs(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'students'), (s) => {
      const list: StudentRegistration[] = [];
      s.forEach(d => list.push(d.data() as StudentRegistration));
      list.sort((a, b) => b.id.localeCompare(a.id));
      setStudents(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'standards'), (s) => {
      const list: AccreditationStandard[] = [];
      s.forEach(d => list.push(d.data() as AccreditationStandard));
      list.sort((a, b) => a.id - b.id);
      setStandards(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'staff'), (s) => {
      const list: StaffMember[] = [];
      s.forEach(d => list.push(d.data() as StaffMember));
      list.sort((a, b) => b.id.localeCompare(a.id));
      setStaff(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'announcements'), (s) => {
      const list: Announcement[] = [];
      s.forEach(d => list.push(d.data() as Announcement));
      list.sort((a, b) => b.date.localeCompare(a.date));
      setAnnouncements(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'notifications'), (s) => {
      const list: SystemNotification[] = [];
      s.forEach(d => list.push(d.data() as SystemNotification));
      list.sort((a, b) => b.date.localeCompare(a.date));
      setNotifications(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'tickets'), (s) => {
      const list: SupportTicket[] = [];
      s.forEach(d => list.push(d.data() as SupportTicket));
      list.sort((a, b) => b.date.localeCompare(a.date));
      setTickets(list);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'supervisors'), (s) => {
      const list: Supervisor[] = [];
      s.forEach(d => list.push(d.data() as Supervisor));
      setSupervisors(list);
    });
    return () => unsub();
  }, []);


  // Actions
  const handleMarkNotifRead = (id: string) => {
    const match = notifications.find(n => n.id === id);
    if (match) {
      saveDocument('notifications', id, { ...match, isRead: true });
    }
  };

  const handleClearNotifications = () => {
    notifications.forEach(n => {
      deleteDocument('notifications', n.id);
    });
  };

  const handleAddIncoming = (docObj: Omit<IncomingDocument, 'id'>) => {
    const id = `inc-${Date.now()}`;
    const newDoc: IncomingDocument = {
      ...docObj,
      id
    };
    saveDocument('incoming', id, newDoc);

    const alertId = `alert-${Date.now()}`;
    const newAlert: SystemNotification = {
      id: alertId,
      title: 'تم تسجيل معاملة بريد وارد',
      message: `تم تدوين الكتاب رسمي رقم ${docObj.bookNo} من ${docObj.sender}.`,
      date: new Date().toISOString(),
      isRead: false,
      type: 'success'
    };
    saveDocument('notifications', alertId, newAlert);
  };

  const handleAddOutgoing = (docObj: Omit<OutgoingDocument, 'id'>) => {
    const id = `out-${Date.now()}`;
    const newDoc: OutgoingDocument = {
      ...docObj,
      id
    };
    saveDocument('outgoing', id, newDoc);

    const alertId = `alert-${Date.now()}`;
    const newAlert: SystemNotification = {
      id: alertId,
      title: 'تم إدراج بيان كتاب صادر',
      message: `تم تسجيل صادر رقم ${docObj.bookNo} معنون للجهة: ${docObj.recipient}.`,
      date: new Date().toISOString(),
      isRead: false,
      type: 'info'
    };
    saveDocument('notifications', alertId, newAlert);
  };

  const handleUpdateIncomingStatus = (id: string, status: DocumentStatus) => {
    const match = incomingDocs.find(d => d.id === id);
    if (match) {
      saveDocument('incoming', id, { ...match, status });
    }
  };

  const handleUpdateOutgoingStatus = (id: string, status: OutgoingStatus) => {
    const match = outgoingDocs.find(d => d.id === id);
    if (match) {
      saveDocument('outgoing', id, { ...match, status });
    }
  };

  const handleDeleteIncoming = (id: string) => {
    deleteDocument('incoming', id);
  };

  const handleDeleteOutgoing = (id: string) => {
    deleteDocument('outgoing', id);
  };

  const handleEditIncoming = (id: string, updatedFields: Partial<IncomingDocument>) => {
    const match = incomingDocs.find(d => d.id === id);
    if (match) {
      saveDocument('incoming', id, { ...match, ...updatedFields });
    }
  };

  const handleEditOutgoing = (id: string, updatedFields: Partial<OutgoingDocument>) => {
    const match = outgoingDocs.find(d => d.id === id);
    if (match) {
      saveDocument('outgoing', id, { ...match, ...updatedFields });
    }
  };

  const handleAddStudent = (student: Omit<StudentRegistration, 'id' | 'registrationDate'>) => {
    const dateStr = new Date().toISOString().split('T')[0];
    const id = `std-${Date.now()}`;
    const newStudent: StudentRegistration = {
      ...student,
      id,
      registrationDate: dateStr
    };
    saveDocument('students', id, newStudent);

    const alertId = `alert-${Date.now()}`;
    const newAlert: SystemNotification = {
      id: alertId,
      title: 'طالب وطني تقدم للتسجيل',
      message: `قام الطالب ${student.name} بملأ استمارة التقديم بمعدل ${student.gpa}%.`,
      date: new Date().toISOString(),
      isRead: false,
      type: 'info'
    };
    saveDocument('notifications', alertId, newAlert);
  };

  const handleUpdateStudentStatus = (id: string, status: StudentStatus) => {
    const match = students.find(s => s.id === id);
    if (match) {
      saveDocument('students', id, { ...match, status });
    }
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm('هل تفضل حذف هذا الملف الطلابي نهائياً؟')) {
      deleteDocument('students', id);
    }
  };

  const handleUpdateStandardProgress = (id: number, progress: number, status: 'satisfied' | 'partially_satisfied' | 'not_satisfied') => {
    const match = standards.find(s => s.id === id);
    if (match) {
      saveDocument('standards', String(id), { ...match, progress, status });
    }
  };

  const handleAddEvidenceFile = (standardId: number, fileName: string) => {
    const match = standards.find(s => s.id === standardId);
    if (match) {
      const updatedFiles = [
        ...match.evidenceFiles,
        { id: `file-${Date.now()}`, name: fileName, date: new Date().toISOString().split('T')[0] }
      ];
      saveDocument('standards', String(standardId), { ...match, evidenceFiles: updatedFiles });
    }
  };

  const handleAddStaff = (member: Omit<StaffMember, 'id' | 'hireDate'>) => {
    const id = `stf-${Date.now()}`;
    const newMember: StaffMember = {
      ...member,
      id,
      hireDate: new Date().toISOString().split('T')[0]
    };
    saveDocument('staff', id, newMember);
  };

  const handleEditStaff = (id: string, updatedFields: Partial<StaffMember>) => {
    const match = staff.find(s => s.id === id);
    if (match) {
      saveDocument('staff', id, { ...match, ...updatedFields });
    }
  };

  const handleDeleteStaff = (id: string) => {
    if (confirm('هل ترغب بتأكيد إقالة أو حذف ملف هذا الأكاديمي من القسم؟')) {
      deleteDocument('staff', id);
    }
  };

  const handleEditStudent = (id: string, updatedFields: Partial<StudentRegistration>) => {
    const match = students.find(s => s.id === id);
    if (match) {
      saveDocument('students', id, { ...match, ...updatedFields });
    }
  };

  const handleAddAnnouncement = (ann: Omit<Announcement, 'id' | 'date'> & { date?: string }) => {
    const id = `ann-${Date.now()}`;
    const newAnn: Announcement = {
      ...ann,
      id,
      date: ann.date || new Date().toISOString().split('T')[0]
    };
    saveDocument('announcements', id, newAnn);
  };

  const handleEditAnnouncement = (id: string, updatedFields: Partial<Announcement>) => {
    const match = announcements.find(a => a.id === id);
    if (match) {
      saveDocument('announcements', id, { ...match, ...updatedFields });
    }
  };

  const handleDeleteAnnouncement = (id: string) => {
    if (confirm('هل ترغب بتأكيد سحب وحذف هذا التعميم؟')) {
      deleteDocument('announcements', id);
    }
  };

  const handleAddTicket = (ticket: Omit<SupportTicket, 'id' | 'date'>) => {
    const id = `tkt-${Date.now()}`;
    const newTicket: SupportTicket = {
      ...ticket,
      id,
      date: new Date().toISOString().split('T')[0],
      status: 'pending'
    };
    saveDocument('tickets', id, newTicket);
  };

  const handleUpdateTicketStatus = (id: string, status: 'pending' | 'in_progress' | 'resolved') => {
    const match = tickets.find(t => t.id === id);
    if (match) {
      saveDocument('tickets', id, { ...match, status });
    }
  };

  const handleAddSupervisor = (sup: Omit<Supervisor, 'id' | 'addedDate'>) => {
    const id = `sup-${Date.now()}`;
    const newSup: Supervisor = {
      ...sup,
      id,
      addedDate: new Date().toISOString().split('T')[0]
    };
    saveDocument('supervisors', id, newSup);

    const alertId = `alert-${Date.now()}`;
    const newAlert: SystemNotification = {
      id: alertId,
      title: 'إضافة مشرف جديد معتمد',
      message: `تم تدوين المشرف ${sup.name} وصلاحياته في البوابة بنجاح.`,
      date: new Date().toISOString(),
      isRead: false,
      type: 'success'
    };
    saveDocument('notifications', alertId, newAlert);
  };

  const handleUpdateSupervisorPermissions = (id: string, permissions: Supervisor['permissions']) => {
    const match = supervisors.find(s => s.id === id);
    if (match) {
      saveDocument('supervisors', id, { ...match, permissions });
    }
    
    // If the updated supervisor is active in session, sync their active permissions
    if (match && currentUser && match.email.toLowerCase() === currentUser.email.toLowerCase()) {
      setCurrentUser(prev => prev ? { ...prev, permissions } : null);
    }
  };

  const handleUpdateSupervisorStatus = (id: string, status: 'active' | 'suspended') => {
    const match = supervisors.find(s => s.id === id);
    if (match) {
      saveDocument('supervisors', id, { ...match, status });
    }
  };

  const handleUpdateSupervisorPassword = (id: string, password: string) => {
    const match = supervisors.find(s => s.id === id);
    if (match) {
      saveDocument('supervisors', id, { ...match, password });
    }
  };

  const handleUpdateSupervisorUsername = (id: string, username: string) => {
    const match = supervisors.find(s => s.id === id);
    if (match) {
      saveDocument('supervisors', id, { ...match, username });
    }
  };

  const handleDeleteSupervisor = (id: string) => {
    deleteDocument('supervisors', id);
  };

  const handleResetDatabase = async () => {
    // Clear storage keys & set State
    localStorage.removeItem('huda_settings');
    localStorage.removeItem('huda_incoming');
    localStorage.removeItem('huda_outgoing');
    localStorage.removeItem('huda_students');
    localStorage.removeItem('huda_standards');
    localStorage.removeItem('huda_staff');
    localStorage.removeItem('huda_announcements');
    localStorage.removeItem('huda_notifications');
    localStorage.removeItem('huda_tickets');
    localStorage.removeItem('huda_supervisors');
    localStorage.removeItem('huda_currentUser');

    await resetDatabaseToFactory({
      settings: initialSettings,
      incoming: initialIncomingDocuments,
      outgoing: initialOutgoingDocuments,
      students: initialStudents,
      standards: initialAccreditationStandards,
      staff: initialStaff,
      announcements: initialAnnouncements,
      notifications: initialNotifications,
      tickets: initialTickets,
      supervisors: initialSupervisors
    });
    
    const mainAdmin = initialSupervisors.find(s => s.role === 'primary_admin');
    if (mainAdmin) {
      setCurrentUser({
        email: mainAdmin.email,
        name: mainAdmin.name,
        role: mainAdmin.role,
        permissions: mainAdmin.permissions
      });
    } else {
      setCurrentUser(null);
    }

    handleNavigate('dashboard');
    alert('تم تهيئة وتصفير قاعدة البيانات المركزية وإرجاع المكاتبات الرسمية وقائمة الطلاب وحساب المشرف المالك الأصلي.');
  };

  // Helper linking to quick actions from home screen dashboard
  const handleQuickAction = (actionType: string) => {
    if (actionType === 'add-student') {
      handleNavigate('student-registration');
    } else if (actionType === 'add-incoming') {
      handleNavigate('incoming');
    }
  };

  // Global search implementation
  const normalizeArabic = (str: string) => {
    if (!str) return '';
    return str
      .toLowerCase()
      .trim()
      .replace(/[أإآ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/[\u064B-\u065F]/g, ''); // Remove Arabic short vowels (diacritics)
  };

  const normQuery = normalizeArabic(searchQuery);

  const searchResultsStudents = normQuery 
    ? students.filter(s => 
        normalizeArabic(s.name).includes(normQuery) || 
        normalizeArabic(s.email || '').includes(normQuery) || 
        normalizeArabic(s.phone || '').includes(normQuery) ||
        normalizeArabic(s.notes || '').includes(normQuery) ||
        normalizeArabic(s.examRollNo || '').includes(normQuery)
      )
    : [];

  const searchResultsIncoming = normQuery
    ? incomingDocs.filter(d => 
        normalizeArabic(d.subject).includes(normQuery) || 
        normalizeArabic(d.bookNo).includes(normQuery) || 
        normalizeArabic(d.sender).includes(normQuery) ||
        normalizeArabic(d.description || '').includes(normQuery)
      )
    : [];

  const searchResultsOutgoing = normQuery
    ? outgoingDocs.filter(d => 
        normalizeArabic(d.subject).includes(normQuery) || 
        normalizeArabic(d.bookNo).includes(normQuery) || 
        normalizeArabic(d.recipient).includes(normQuery) ||
        normalizeArabic(d.description || '').includes(normQuery)
      )
    : [];

  const searchResultsStaff = normQuery
    ? staff.filter(s => 
        normalizeArabic(s.name).includes(normQuery) || 
        normalizeArabic(s.specialty).includes(normQuery) || 
        normalizeArabic(s.title || '').includes(normQuery) ||
        normalizeArabic(s.email || '').includes(normQuery) ||
        normalizeArabic(s.phone || '').includes(normQuery)
      )
    : [];

  const searchResultsAnnouncements = normQuery
    ? announcements.filter(a => 
        normalizeArabic(a.title).includes(normQuery) || 
        normalizeArabic(a.content).includes(normQuery) ||
        normalizeArabic(a.category || '').includes(normQuery)
      )
    : [];

  const searchResultsTickets = normQuery
    ? tickets.filter(t => 
        normalizeArabic(t.subject).includes(normQuery) || 
        normalizeArabic(t.description).includes(normQuery) ||
        normalizeArabic(t.requesterName).includes(normQuery) ||
        normalizeArabic(t.type).includes(normQuery)
      )
    : [];

  const searchResultsStandards = normQuery
    ? standards.filter(st => 
        normalizeArabic(st.title).includes(normQuery) || 
        normalizeArabic(st.titleAr || '').includes(normQuery) ||
        st.requirements.some(req => normalizeArabic(req).includes(normQuery))
      )
    : [];

  const totalSearchResults = 
    searchResultsStudents.length + 
    searchResultsIncoming.length + 
    searchResultsOutgoing.length + 
    searchResultsStaff.length +
    searchResultsAnnouncements.length +
    searchResultsTickets.length +
    searchResultsStandards.length;

  const currentPageConfig = getAllPages().find(p => p.id === activePage);
  const isCustomPage = !!currentPageConfig?.isCustom;

  return (
    <div className="min-h-screen bg-transparent cyber-grid flex flex-col font-sans selection:bg-blue-600 selection:text-white antialiased relative min-w-0" dir={dir}>
      {/* Dynamic atmospheric ambient nebula animations */}
      <VisualAtmosphere activePage={activePage} />

      {/* Site Background Video Overlay with adjustable opacity, completely muted, playing in looping fashion */}
      {settings.isVideoBgEnabled && settings.videoBgUrl && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          <video
            key={settings.videoBgUrl}
            autoPlay
            loop
            muted
            playsInline
            src={settings.videoBgUrl}
            className="w-full h-full object-cover"
            style={{
              opacity: (settings.videoBgOpacity ?? 30) / 100
            }}
          />
        </div>
      )}

      {/* Site Background Image or Video Overlay with Animated Panning/Zooming and Soft Interactive Glows */}
      {settings.siteBgUrl && (
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
          {settings.siteBgUrl.startsWith('data:video/') || settings.siteBgUrl.toLowerCase().endsWith('.mp4') || settings.siteBgUrl.toLowerCase().endsWith('.webm') || settings.siteBgUrl.toLowerCase().endsWith('.ogg') || settings.siteBgUrl.toLowerCase().endsWith('.mov') || settings.siteBgUrl.toLowerCase().includes('/video/') ? (
            /* Silent background video with adjustable opacity */
            <video
              key={settings.siteBgUrl}
              autoPlay
              loop
              muted
              playsInline
              src={settings.siteBgUrl}
              className="w-full h-full object-cover"
              style={{
                opacity: (settings.siteBgOpacity ?? 30) / 100
              }}
            />
          ) : (
            /* Animated Background Image layer */
            <div 
              className="absolute -inset-10 bg-cover bg-center animate-bg-pan-zoom"
              style={{ 
                backgroundImage: `url(${settings.siteBgUrl})`,
                opacity: (settings.siteBgOpacity ?? 30) / 100
              }}
            />
          )}
          
          {/* Subtle Dynamic Ambient Glow Overlays */}
          <div 
            className="absolute inset-0 animate-slow-pulse-glow mix-blend-screen"
            style={{
              backgroundImage: 'radial-gradient(circle at 15% 15%, rgba(59, 130, 246, 0.15) 0%, transparent 60%)'
            }}
          />
          <div 
            className="absolute inset-0 animate-slow-pulse-glow mix-blend-screen"
            style={{
              backgroundImage: 'radial-gradient(circle at 85% 85%, rgba(6, 182, 212, 0.12) 0%, transparent 55%)',
              animationDelay: '4s'
            }}
          />
          <div 
            className="absolute inset-0 animate-light-sway-glow mix-blend-color-dodge"
            style={{
              backgroundImage: 'radial-gradient(circle at 50% 25%, rgba(168, 85, 247, 0.08) 0%, transparent 70%)',
              animationDelay: '2s'
            }}
          />
        </div>
      )}
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --custom-text-primary: ${settings.textColorPrimary || '#e2e8f0'};
          --custom-text-headers: ${settings.textColorHeaders || '#ffffff'};
          --custom-text-accent: ${settings.textColorAccent || '#10b981'};
        }
        
        /* Apply dynamic primary text colors (safely avoiding any light containers, gray containers, or forms/dialogs) */
        body {
          color: var(--custom-text-primary);
        }
        
        p:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        span:not(.no-overwrite-color):not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        li:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        td:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        th:not(.no-overwrite-color):not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        label:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *) {
          color: var(--custom-text-primary) !important;
        }
        
        /* Apply dynamic header text colors (safely avoiding any light containers, gray containers, or forms/dialogs) */
        h1:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        h2:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        h3:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        h4:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        h5:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        h6:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        .font-black:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        .font-extrabold:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *):not([class*="bg-indigo-"] *):not([class*="bg-blue-"] *):not(form *):not(dialog *), 
        strong:not([class*="bg-white"] *):not([class*="bg-slate-50"] *):not([class*="bg-slate-100"] *):not([class*="bg-slate-150"] *):not([class*="bg-gray-"] *) {
          color: var(--custom-text-headers) !important;
        }
        
        /* Apply dynamic accent colors */
        .text-emerald-500, .text-emerald-600, .text-emerald-700, .text-emerald-800, .text-teal-600, .text-blue-600, .accent-custom {
          color: var(--custom-text-accent) !important;
        }
        
        .hover\\:text-emerald-600:hover, .hover\\:text-emerald-700:hover {
          color: var(--custom-text-accent) !important;
        }
      ` }} />
      
      {/* Upper header navigation toolbar */}
      <Header 
        settings={settings}
        notifications={notifications}
        onMarkRead={handleMarkNotifRead}
        onClearNotifications={handleClearNotifications}
        onNavigate={handleNavigate}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentUser={currentUser}
        supervisors={supervisors}
        onLogout={() => setCurrentUser(null)}
        activePage={activePage}
      />

      <div className="flex-1 flex max-w-7xl w-full mx-auto relative">
        
        {/* Navigation panel */}
        <Sidebar 
          activePage={activePage}
          onNavigate={handleNavigate}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          settings={settings}
          incomingCount={incomingDocs.filter(d => d.status === 'pending').length}
          pendingStudentsCount={students.filter(s => s.status === 'pending').length}
          currentUser={currentUser}
          onLogout={() => setCurrentUser(null)}
          onSaveSettings={saveSiteSettings}
        />

        {/* Core dynamic content workspace panels */}
        <main 
          className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden"
          style={{ perspective: '1200px', transformStyle: 'preserve-3d' }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={activeVariants.initial}
              animate={activeVariants.animate}
              exit={activeVariants.exit}
              transition={activeVariants.transition}
              className="w-full min-h-full origin-center pb-10"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {activePage === 'dashboard' && (
            <DashboardView 
              incomingDocs={incomingDocs}
              outgoingDocs={outgoingDocs}
              students={students}
              standards={standards}
              staff={staff}
              announcements={announcements}
              onNavigate={handleNavigate}
              onQuickAction={handleQuickAction}
              settings={settings}
              onSaveSettings={saveSiteSettings}
              isVisitor={!currentUser}
              onSelectAnnouncement={(ann) => {
                handleSelectAnnouncement(ann);
                handleNavigate('announcement-detail');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activePage === 'incoming' && (
            <DocumentWorkflowView 
              incomingDocs={incomingDocs}
              outgoingDocs={outgoingDocs}
              onAddIncoming={handleAddIncoming}
              onAddOutgoing={handleAddOutgoing}
              onUpdateIncomingStatus={handleUpdateIncomingStatus}
              onUpdateOutgoingStatus={handleUpdateOutgoingStatus}
              onDeleteIncoming={handleDeleteIncoming}
              onDeleteOutgoing={handleDeleteOutgoing}
              onEditIncoming={handleEditIncoming}
              onEditOutgoing={handleEditOutgoing}
              initialTab="incoming"
              isVisitor={!currentUser}
              settings={settings}
            />
          )}

          {activePage === 'outgoing' && (
            <DocumentWorkflowView 
              incomingDocs={incomingDocs}
              outgoingDocs={outgoingDocs}
              onAddIncoming={handleAddIncoming}
              onAddOutgoing={handleAddOutgoing}
              onUpdateIncomingStatus={handleUpdateIncomingStatus}
              onUpdateOutgoingStatus={handleUpdateOutgoingStatus}
              onDeleteIncoming={handleDeleteIncoming}
              onDeleteOutgoing={handleDeleteOutgoing}
              onEditIncoming={handleEditIncoming}
              onEditOutgoing={handleEditOutgoing}
              initialTab="outgoing"
              isVisitor={!currentUser}
              settings={settings}
            />
          )}

          {activePage === 'student-registration' && (
            <StudentRegistrationView 
              students={students}
              onAddStudent={handleAddStudent}
              onUpdateStatus={handleUpdateStudentStatus}
              onDeleteStudent={handleDeleteStudent}
              onEditStudent={handleEditStudent}
              isVisitor={!currentUser}
              settings={settings}
            />
          )}

          {activePage === 'accreditation' && (
            <AccreditationView 
              standards={standards}
              onUpdateStandardProgress={handleUpdateStandardProgress}
              onAddEvidenceFile={handleAddEvidenceFile}
              isVisitor={!currentUser}
              settings={settings}
              onSaveSettings={saveSiteSettings}
            />
          )}

          {activePage === 'staff' && (
            <StaffView 
              staffList={staff}
              onAddStaff={handleAddStaff}
              onDeleteStaff={handleDeleteStaff}
              onEditStaff={handleEditStaff}
              isVisitor={!currentUser}
              settings={settings}
            />
          )}

          {activePage === 'announcements' && (
            <AnnouncementsView 
              announcements={announcements}
              onAddAnnouncement={handleAddAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onEditAnnouncement={handleEditAnnouncement}
              isVisitor={!currentUser}
              settings={settings}
            />
          )}

          {activePage === 'announcement-detail' && selectedAnnouncement && (
            <AnnouncementDetailView 
              announcement={selectedAnnouncement}
              onBack={() => {
                handleSelectAnnouncement(null);
                handleNavigate('dashboard');
              }}
              allAnnouncements={announcements}
              onSelectAnother={(ann) => {
                handleSelectAnnouncement(ann);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {activePage === 'services' && (
            <ServicesView 
              tickets={tickets}
              onAddTicket={handleAddTicket}
              onUpdateTicketStatus={handleUpdateTicketStatus}
              settings={settings}
              isVisitor={!currentUser}
              onSaveSettings={saveSiteSettings}
            />
          )}

          {activePage === 'about' && (
            <AboutView 
              settings={settings}
            />
          )}

          {activePage === 'vision' && (
            <VisionView 
              settings={settings} 
              onSaveSettings={saveSiteSettings}
              isVisitor={!currentUser}
            />
          )}

          {activePage === 'division-tasks' && (
            <DivisionTasksView 
              settings={settings} 
              onSaveSettings={saveSiteSettings}
              isVisitor={!currentUser}
            />
          )}

          {activePage === 'division-units' && (
            <DivisionUnitsView 
              isVisitor={!currentUser}
              settings={settings}
            />
          )}

          {activePage === 'contact-us' && (
            <ContactUsView 
              settings={settings} 
              onAddTicket={handleAddTicket} 
            />
          )}

          {activePage === 'settings' && (
            <SiteSettingsView 
              settings={settings}
              onSaveSettings={saveSiteSettings}
              onResetDatabase={handleResetDatabase}
              isVisitor={!currentUser}
              supervisors={supervisors}
              currentUserEmail={currentUser?.email || ''}
              onAddSupervisor={handleAddSupervisor}
              onUpdatePermissions={handleUpdateSupervisorPermissions}
              onUpdateStatus={handleUpdateSupervisorStatus}
              onDeleteSupervisor={handleDeleteSupervisor}
              onUpdatePassword={handleUpdateSupervisorPassword}
              onUpdateUsername={handleUpdateSupervisorUsername}
              hasSupervisorsPermission={!!currentUser && (currentUser?.role === 'primary_admin' || !!currentUser?.permissions?.manageSupervisors)}
              defaultTab="general"
            />
          )}

          {activePage === 'supervisors' && (
            <SiteSettingsView 
              settings={settings}
              onSaveSettings={saveSiteSettings}
              onResetDatabase={handleResetDatabase}
              isVisitor={!currentUser}
              supervisors={supervisors}
              currentUserEmail={currentUser?.email || ''}
              onAddSupervisor={handleAddSupervisor}
              onUpdatePermissions={handleUpdateSupervisorPermissions}
              onUpdateStatus={handleUpdateSupervisorStatus}
              onDeleteSupervisor={handleDeleteSupervisor}
              onUpdatePassword={handleUpdateSupervisorPassword}
              onUpdateUsername={handleUpdateSupervisorUsername}
              hasSupervisorsPermission={!!currentUser && (currentUser?.role === 'primary_admin' || !!currentUser?.permissions?.manageSupervisors)}
              defaultTab="supervisors"
            />
          )}

          {activePage === 'login' && (
            <LoginView 
              settings={settings}
              supervisors={supervisors}
              onLoginSuccess={(email, name, role, permissions) => {
                setCurrentUser({ email, name, role, permissions });
                handleNavigate('dashboard');
              }}
            />
          )}

          {/* Dynamic route rendering for dynamically added future custom pages */}
          {isCustomPage && currentPageConfig && (
            <BeautifulCustomContentView 
              content={currentPageConfig.customContent || ''}
              title={settings?.pageCustomizations?.[currentPageConfig.id]?.title || currentPageConfig.name}
              description={settings?.pageCustomizations?.[currentPageConfig.id]?.description}
              titleColor={settings?.pageCustomizations?.[currentPageConfig.id]?.titleColor}
              descriptionColor={settings?.pageCustomizations?.[currentPageConfig.id]?.descriptionColor}
            />
          )}

          {/* Fallback 404 page for unregistered/unknown routes */}
          {activePage === '404' && (
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6" dir="rtl">
              <div className="w-20 h-20 bg-rose-950/30 border border-rose-900/40 rounded-3xl flex items-center justify-center mb-6 text-rose-500">
                <Sparkles className="w-10 h-10" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white mb-2">عذراً، لم نتمكن من العثور على الصفحة المطلوبة!</h1>
              <p className="text-xs sm:text-sm text-slate-400 max-w-md mb-8 leading-relaxed">
                الصفحة التي تحاول الوصول إليها قد تكون تم نقلها، أو تعديل اسمها، أو أنها غير موجودة في الروابط المسجلة بالنظام التلقائي.
              </p>
              <button
                onClick={() => handleNavigate('dashboard')}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-md shadow-blue-500/20 active:scale-95 cursor-pointer"
              >
                العودة للرئيسية
              </button>
            </div>
          )}

          {/* Special results global search results query view page */}
          {activePage === 'search' && (
            <div className="space-y-6 text-right" dir="rtl">
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
                  <Search className="w-6 h-6 text-blue-400" />
                  <span>نتائج مخرجات البحث الأكاديمي الشامل</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 font-medium">
                  تم العثور على <span className="text-emerald-400 font-extrabold text-base">{totalSearchResults}</span> نتيجة بحث حقيقية مطابقة للكلمة المبحوثة: <span className="font-extrabold text-blue-400">"{searchQuery}"</span>
                </p>
              </div>

              {totalSearchResults === 0 ? (
                <div className="bg-slate-900 border border-slate-800/80 p-16 text-center text-slate-400 rounded-2xl">
                  <Search className="w-12 h-12 text-slate-700 mx-auto mb-4 animate-bounce" />
                  <p className="font-bold text-base text-slate-200">لا توجد نتائج مطابقة لبحثك حالياً!</p>
                  <p className="text-xs text-slate-500 mt-1">جرّب كتابة مصطلحات أخرى مثل مسمى كتاب رسمي، اسم طالب، اختصاص تدريسي، أو قسم تكنولوجي.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Category 1: Students */}
                  {searchResultsStudents.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                      <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <GraduationCap className="w-5 h-5 text-blue-400" />
                        <span>الطلاب المسجلون بقوائم القبول ({searchResultsStudents.length})</span>
                      </h3>
                      <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto pr-1">
                        {searchResultsStudents.map(s => (
                          <div 
                            key={s.id} 
                            onClick={() => handleNavigate('student-registration')}
                            className="py-3 hover:bg-slate-850/50 transition-all flex justify-between items-center cursor-pointer text-xs rounded-lg px-2"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-extrabold text-slate-200 text-sm">{s.name}</span>
                              <span className="text-slate-500 text-[10px]">رقم الامتحان: {s.examRollNo} • هاتف: {s.phone}</span>
                            </div>
                            <div className="text-left">
                              <span className="font-bold text-emerald-400 block">معدل: {s.gpa}%</span>
                              <span className="text-[10px] text-slate-400 bg-slate-950 px-2 py-0.5 rounded-md border border-slate-800 inline-block mt-1">
                                {s.shift === 'morning' ? 'صباحي' : 'مسائي'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category 2: Correspondence Official Documents */}
                  {(searchResultsIncoming.length > 0 || searchResultsOutgoing.length > 0) && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                      <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <FileText className="w-5 h-5 text-amber-400" />
                        <span>الكتب والمكاتبات الرسمية ({searchResultsIncoming.length + searchResultsOutgoing.length})</span>
                      </h3>
                      <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto pr-1 text-xs">
                        {searchResultsIncoming.map(d => (
                          <div 
                            key={d.id} 
                            onClick={() => handleNavigate('incoming')}
                            className="py-3 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer rounded-lg px-2 transition-all"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-200">وارد رقم {d.bookNo}: {d.subject}</span>
                              <span className="text-slate-500 text-[10px] mt-0.5">الجهة المرسلة: {d.sender}</span>
                            </div>
                            <span className="bg-teal-950/80 border border-teal-800/50 text-teal-400 text-[9px] px-2 py-0.5 rounded-full shrink-0">كتاب وارد</span>
                          </div>
                        ))}
                        {searchResultsOutgoing.map(d => (
                          <div 
                            key={d.id} 
                            onClick={() => handleNavigate('outgoing')}
                            className="py-3 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer rounded-lg px-2 transition-all"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-200">صادر رقم {d.bookNo}: {d.subject}</span>
                              <span className="text-slate-500 text-[10px] mt-0.5">الجهة المستلمة: {d.recipient}</span>
                            </div>
                            <span className="bg-blue-950/80 border border-blue-800/50 text-blue-400 text-[9px] px-2 py-0.5 rounded-full shrink-0">كتاب صادر</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category 3: Staff faculty */}
                  {searchResultsStaff.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                      <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Users className="w-5 h-5 text-purple-400" />
                        <span>أعضاء الهيئة التدريسية والكادر ({searchResultsStaff.length})</span>
                      </h3>
                      <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto pr-1 text-xs">
                        {searchResultsStaff.map(m => (
                          <div 
                            key={m.id} 
                            onClick={() => handleNavigate('staff')}
                            className="py-3 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer rounded-lg px-2 transition-all"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-200">{m.name}</span>
                              <span className="text-slate-500 text-[10px]">الاختصاص: {m.specialty} • الدرجة العلمية: {m.scientificRank}</span>
                            </div>
                            <span className="text-slate-400 text-[10px] bg-slate-950 border border-slate-850 px-2 py-1 rounded">التفاصيل 👁️</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category 4: Announcements */}
                  {searchResultsAnnouncements.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                      <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Megaphone className="w-5 h-5 text-rose-400" />
                        <span>التبليغات والإعلانات الرسمية ({searchResultsAnnouncements.length})</span>
                      </h3>
                      <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto pr-1 text-xs">
                        {searchResultsAnnouncements.map(a => (
                          <div 
                            key={a.id} 
                            onClick={() => handleNavigate('announcements')}
                            className="py-3 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer rounded-lg px-2 transition-all"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-200">{a.title}</span>
                              <span className="text-slate-500 text-[10px] line-clamp-1">{a.content}</span>
                            </div>
                            <span className="bg-rose-950/60 border border-rose-900/40 text-rose-400 text-[9px] px-2 py-0.5 rounded">إعلان هام</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category 5: Tickets / Support Services */}
                  {searchResultsTickets.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                      <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Layers className="w-5 h-5 text-cyan-400" />
                        <span>طلبات وخدمات الطلاب والكادر ({searchResultsTickets.length})</span>
                      </h3>
                      <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto pr-1 text-xs">
                        {searchResultsTickets.map(t => (
                          <div 
                            key={t.id} 
                            onClick={() => handleNavigate('services')}
                            className="py-3 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer rounded-lg px-2 transition-all"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-200">طلب {t.type}: {t.subject}</span>
                              <span className="text-slate-500 text-[10px]">مقدّم الطلب: {t.requesterName} ({t.role === 'student' ? 'طالب' : 'تدريسي'})</span>
                            </div>
                            <span className={`text-[9px] px-2 py-0.5 rounded border ${
                              t.status === 'resolved' ? 'bg-emerald-950/80 border-emerald-800 text-emerald-400' :
                              t.status === 'in_progress' ? 'bg-indigo-950/80 border-indigo-800 text-indigo-400' :
                              'bg-amber-950/80 border-amber-800 text-amber-400'
                            }`}>
                              {t.status === 'resolved' ? 'مكتمل' : t.status === 'in_progress' ? 'قيد العمل' : 'قيد الانتظار'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Category 6: Accreditation Standards */}
                  {searchResultsStandards.length > 0 && (
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-lg">
                      <h3 className="font-extrabold text-sm text-slate-100 flex items-center gap-1.5 pb-2 border-b border-slate-800">
                        <Award className="w-5 h-5 text-emerald-400" />
                        <span>معايير وشواهد الاعتماد الأكاديمي ({searchResultsStandards.length})</span>
                      </h3>
                      <div className="divide-y divide-slate-800 max-h-60 overflow-y-auto pr-1 text-xs">
                        {searchResultsStandards.map(st => (
                          <div 
                            key={st.id} 
                            onClick={() => handleNavigate('accreditation')}
                            className="py-3 hover:bg-slate-850/50 flex justify-between items-center cursor-pointer rounded-lg px-2 transition-all"
                          >
                            <div className="flex flex-col gap-0.5">
                              <span className="font-bold text-slate-200">{st.titleAr}</span>
                              <span className="text-slate-500 text-[10px]">المعيار: {st.title}</span>
                            </div>
                            <span className="text-emerald-400 font-mono text-[10px] font-bold">نسبة: {st.progress}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                </div>
              )}
            </div>
          )}
            </motion.div>
          </AnimatePresence>
        </main>

      </div>

      {/* Dynamic educational footer with custom glowing theme assets */}
      <footer className="relative bg-slate-950 border-t border-slate-900 mt-16 pt-16 pb-12 overflow-hidden text-right" dir="rtl">
        {/* Footer Background Image Overlay */}
        {settings.footerBgUrl && (
          <div 
            className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
            style={{ 
              backgroundImage: `url(${settings.footerBgUrl})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: (settings.footerBgOpacity ?? 20) / 100
            }}
          />
        )}
        
        {/* Soft glowing ambient radial gradients */}
        <div className="absolute top-0 right-1/4 w-[400px] h-[200px] bg-blue-500/5 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-[300px] h-[150px] bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 font-sans">
            
            {/* Column 1: College Info / About */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600/10 border border-blue-500/20 rounded-xl flex items-center justify-center text-blue-400 shadow-lg shadow-blue-500/5">
                  <GraduationCap className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h4 className="font-black text-base text-white tracking-tight">{settings.deptName || "كلية الهدى الجامعة"}</h4>
                  <p className="text-[10px] text-slate-500 font-semibold" dir="ltr">Al-Huda University College</p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
                {settings.footerAboutText || "نظام إدارة المعاملات والمخاطبات الرسمية والخدمات الأكاديمية المتطورة. صُممت المنصة لتوفير أحدث بيئة عمل رقمية تخدم الطلبة وأعضاء الكادر التدريسي."}
              </p>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 flex-wrap">
                {settings.footerMapUrl ? (
                  <a 
                    href={settings.footerMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1.5 hover:text-blue-450 text-blue-400 transition-colors font-bold border-b border-blue-500/25 pb-0.5"
                    title="تحقق من موقعنا الجغرافي على الخريطة"
                  >
                    <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{settings.footerAddress || "العراق - الانبار - الرمادي"}</span>
                  </a>
                ) : (
                  <div className="flex items-center gap-1.5 hover:text-blue-400 transition-colors">
                    <MapPin className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{settings.footerAddress || "العراق - الانبار - الرمادي"}</span>
                  </div>
                )}
                <span className="text-slate-800 font-mono">|</span>
                <div className="flex items-center gap-1.5 hover:text-blue-400 transition-colors">
                  <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <a href={`mailto:${settings.footerEmail || 'it@uoalhuda.edu.iq'}`} className="hover:underline font-semibold font-sans">
                    {settings.footerEmail || "it@uoalhuda.edu.iq"}
                  </a>
                </div>
              </div>
            </div>

            {/* Column 2: Quick Links */}
            <div className="space-y-4">
              <h4 className="font-black text-sm text-slate-100 pb-2 border-b border-slate-900 relative inline-block">
                الروابط السريعة
                <span className="absolute bottom-0 right-0 w-8 h-0.5 bg-blue-500" />
              </h4>
              <ul className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                {settings.customQuickLinks && settings.customQuickLinks.length > 0 ? (
                  settings.customQuickLinks.map((link) => (
                    <li key={link.id}>
                      <button 
                        onClick={() => handleQuickLinkClick(link.url)}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium text-right"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>{link.title}</span>
                      </button>
                    </li>
                  ))
                ) : (
                  <>
                    <li>
                      <button 
                        onClick={() => handleNavigate('dashboard')}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>الرئيسية</span>
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleNavigate('student-registration')}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>تسجيل الطلبة</span>
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleNavigate('services')}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>الالتحاق والخدمات</span>
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleNavigate('announcements')}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>الأخبار والأحداث</span>
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleNavigate('accreditation')}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>الاعتماد المؤسسي</span>
                      </button>
                    </li>
                    <li>
                      <button 
                        onClick={() => handleNavigate('contact-us')}
                        className="flex items-center gap-1 text-slate-400 hover:text-blue-400 hover:translate-x-[-4px] transition-all cursor-pointer font-medium"
                      >
                        <ChevronRight className="w-3.5 h-3.5 text-blue-500/60 shrink-0" />
                        <span>اتصل بنا</span>
                      </button>
                    </li>
                  </>
                )}
              </ul>
            </div>

            {/* Column 3: Social Interactions / Communications */}
            <div className="space-y-4 text-right">
              <h4 className="font-black text-sm text-slate-100 pb-2 border-b border-slate-900 relative inline-block">
                مواقع التواصل
                <span className="absolute bottom-0 right-0 w-8 h-0.5 bg-blue-500" />
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                يمكنك التفاعل ومتابعة آخر مستجدات وقرارات الكلية الرسمية عبر قنوات التواصل الاجتماعي والبريد الوزاري المعتمد.
              </p>
              
              {/* Dynamic communication channels buttons with pure icon badges and URLs */}
              <div className="flex flex-wrap gap-2.5 pt-1 justify-start">
                {[
                  { icon: Globe, url: settings.socialWebsite, label: 'الموقع الإلكتروني', color: 'hover:text-blue-400 hover:bg-blue-500/15 border-slate-900', hoverBg: 'hover:border-blue-500/40 text-blue-400' },
                  { icon: Facebook, url: settings.socialFacebook, label: 'فيسبوك', color: 'hover:text-sky-400 hover:bg-sky-500/15 border-slate-900', hoverBg: 'hover:border-sky-500/40 text-sky-450' },
                  { icon: Instagram, url: settings.socialInstagram, label: 'انستغرام', color: 'hover:text-pink-450 hover:bg-pink-500/15 border-slate-900', hoverBg: 'hover:border-pink-500/40 text-pink-400' },
                  { icon: Send, url: settings.socialTelegram, label: 'تلغرام', color: 'hover:text-indigo-400 hover:bg-indigo-505/15 border-slate-900', hoverBg: 'hover:border-indigo-500/40 text-indigo-400' },
                  { icon: Youtube, url: settings.socialYoutube, label: 'يوتيوب', color: 'hover:text-red-400 hover:bg-red-500/15 border-slate-900', hoverBg: 'hover:border-red-500/40 text-red-400' },
                  { icon: MessageSquare, url: settings.socialWhatsapp, label: 'واتساب', color: 'hover:text-emerald-500 hover:bg-emerald-500/15 border-slate-900', hoverBg: 'hover:border-emerald-500/40 text-emerald-400' },
                  { icon: Linkedin, url: settings.socialLinkedin, label: 'لينكدإن', color: 'hover:text-cyan-500 hover:bg-cyan-500/15 border-slate-900', hoverBg: 'hover:border-cyan-500/40 text-cyan-400' }
                ].filter(social => social.url).map((social, i) => {
                  const IconComponent = social.icon;
                  return (
                    <a
                      key={i}
                      href={social.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      title={social.label}
                      className={`w-10 h-10 bg-slate-950 border border-slate-900 rounded-xl flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg hover:shadow-blue-500/5 cursor-pointer ${social.color} ${social.hoverBg}`}
                    >
                      <IconComponent className="w-5 h-5 shrink-0" />
                    </a>
                  );
                })}
              </div>
            </div>

          </div>

          {/* Copyrights ribbon bar */}
          <div className="mt-12 pt-6 border-t border-slate-900 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-sans">
            <p className="font-bold text-slate-400 text-center sm:text-right">
              © 2026 كلية الهدى الجامعة — شعبة تكنولوجيا المعلومات والاتصالات
            </p>
            <p className="text-[10px] text-slate-600 font-medium tracking-tight hover:text-slate-400 transition-colors" dir="ltr">
              Secure Cloud Infrastructure Managed by Al Huda IT Division
            </p>
          </div>
        </div>
      </footer>

      {/* 3D Transitions Customizer fixed-floating panel (Only visible for Admins / Supervisors on the settings page) */}
      {currentUser && activePage === 'settings' && (
        <div className="fixed bottom-6 left-6 z-50 text-right font-sans" dir="rtl">
          <AnimatePresence>
            {showAnimationsPanel && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-slate-950/95 border border-slate-800/85 text-white rounded-2xl p-5 w-72 sm:w-80 shadow-2xl mb-3 backdrop-blur-md"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-800/80 mb-3.5">
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" />
                    <span className="font-extrabold text-xs text-slate-100">تخصيص الانتقالات ثلاثية الأبعاد 🎬✨</span>
                  </div>
                  <button 
                    onClick={() => setShowAnimationsPanel(false)}
                    className="text-slate-400 hover:text-white text-xs px-2 py-0.5 rounded-md hover:bg-slate-900"
                  >
                    إغلاق ✕
                  </button>
                </div>

                <p className="text-[10px] text-slate-400 leading-relaxed mb-3.5">
                  اختر نمط الحركة المفضّل لديك للتنقل بين قوائم البوابة الأكاديمية. يمكنك استرجاع الوضع الطبيعي في أي وقت لاحق.
                </p>

                <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                  {/* Standard / Regular Mode */}
                  <button
                    onClick={() => changeTransitionType('standard')}
                    className={`w-full text-right p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      transitionType === 'standard'
                        ? 'bg-emerald-600/20 border-emerald-500/80 text-emerald-400 font-extrabold pb-2'
                        : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900 hover:border-slate-800 text-slate-300 pb-2'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Undo2 className="w-3.5 h-3.5 text-slate-400" />
                      <div className="text-right">
                        <span className="block">الوضع الطبيعي الافتراضي 🍃</span>
                        <span className="text-[9px] text-slate-500 block font-normal">استرجاع التحوّل المائي الثنائي الأبعاد</span>
                      </div>
                    </div>
                    {transitionType === 'standard' && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>

                  {/* Flip 3D */}
                  <button
                    onClick={() => changeTransitionType('flip3d')}
                    className={`w-full text-right p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      transitionType === 'flip3d'
                        ? 'bg-blue-600/20 border-blue-500/80 text-blue-400 font-extrabold pb-2'
                        : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900 hover:border-slate-800 text-slate-300 pb-2'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Layers className="w-3.5 h-3.5 text-blue-400" />
                      <div className="text-right">
                        <span>انقلاب مجسم ثلاثي الأبعاد 🔁</span>
                        <span className="text-[9px] text-slate-500 block font-normal">دوران كامل للبطاقة عبر محور الـ Y</span>
                      </div>
                    </div>
                    {transitionType === 'flip3d' && <Check className="w-3.5 h-3.5 text-blue-400" />}
                  </button>

                  {/* Rotate 3D Cube */}
                  <button
                    onClick={() => changeTransitionType('rotate3d')}
                    className={`w-full text-right p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      transitionType === 'rotate3d'
                        ? 'bg-indigo-600/20 border-indigo-500/80 text-indigo-400 font-extrabold pb-2'
                        : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900 hover:border-slate-800 text-slate-300 pb-2'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Box className="w-3.5 h-3.5 text-indigo-400" />
                      <div className="text-right">
                        <span>انزلاق مكعبي ثلاثي الأبعاد 📦</span>
                        <span className="text-[9px] text-slate-500 block font-normal">تأثير دوران الصندوق من الأسفل للأعلى</span>
                      </div>
                    </div>
                    {transitionType === 'rotate3d' && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                  </button>

                  {/* Scale 3D Deep */}
                  <button
                    onClick={() => changeTransitionType('scale3d')}
                    className={`w-full text-right p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      transitionType === 'scale3d'
                        ? 'bg-amber-600/20 border-amber-500/80 text-amber-400 font-extrabold pb-2'
                        : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900 hover:border-slate-800 text-slate-300 pb-2'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      <div className="text-right">
                        <span>عمق وتكبير مجسّم عميق 🔎</span>
                        <span className="text-[9px] text-slate-500 block font-normal">تمدد كروي ثلاثي الأبعاد مع تلاشي الغسق</span>
                      </div>
                    </div>
                    {transitionType === 'scale3d' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </button>

                  {/* Twist 3D Helix */}
                  <button
                    onClick={() => changeTransitionType('twist3d')}
                    className={`w-full text-right p-2.5 rounded-xl border text-xs flex items-center justify-between transition-all cursor-pointer ${
                      transitionType === 'twist3d'
                        ? 'bg-rose-600/20 border-rose-500/80 text-rose-400 font-extrabold pb-2'
                        : 'bg-slate-900/40 border-slate-850 hover:bg-slate-900 hover:border-slate-800 text-slate-300 pb-2'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-3.5 h-3.5 text-rose-400 animate-spin-slow" />
                      <div className="text-right">
                        <span>تداخل حلزوني دوار 🌀</span>
                        <span className="text-[9px] text-slate-500 block font-normal">دوران حلزوني محور على الزوايا المجسمة</span>
                      </div>
                    </div>
                    {transitionType === 'twist3d' && <Check className="w-3.5 h-3.5 text-rose-400" />}
                  </button>
                </div>

                <div className="mt-4 pt-3.5 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[9px] text-slate-500">تم الحفظ تلقائياً في المتصفح</span>
                  <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[9px] text-slate-400 font-mono">
                    {transitionType === 'standard' ? 'Default 2D' : `Active 3D: ${transitionType}`}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Floating action toggle button */}
          <button
            onClick={() => setShowAnimationsPanel(!showAnimationsPanel)}
            className="flex items-center gap-2 px-4 py-3 rounded-full bg-slate-900/95 hover:bg-slate-850 text-white border border-slate-800 hover:border-slate-700 shadow-2xl transition-all font-bold hover:scale-105 active:scale-95 text-xs cursor-pointer group"
          >
            <Sparkles className="w-4 h-4 text-amber-400 animate-pulse group-hover:rotate-12 transition-transform" />
            <span>تأثيرات الانتقال 3D 🎬✨</span>
            
            {transitionType !== 'standard' && (
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            )}
          </button>
        </div>
      )}

      {/* AI Admin Copilot Chat Assistant - Restricted exclusively to logged-in administrator portal supervisors on settings page */}
      {currentUser && activePage === 'settings' && (
        <AdminAICopilot
          settings={settings}
          onSaveSettings={saveSiteSettings}
          supervisors={supervisors}
          students={students}
          incomingDocs={incomingDocs}
          onNavigate={handleNavigate}
          activePage={activePage}
        />
      )}

      {/* Floating Scroll to Top Button (Smooth mobile upward travel) */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.8, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 15 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 right-6 z-50 p-3.5 rounded-full bg-slate-900/95 border border-slate-800/80 text-cyan-400 hover:text-white shadow-2xl backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-cyan-500/50 hover:shadow-cyan-500/20 active:scale-90 cursor-pointer flex items-center justify-center group"
            title="الرجوع إلى أعلى الصفحة"
            aria-label="الرجوع إلى أعلى الصفحة"
          >
            <ArrowUp className="w-5 h-5 shrink-0 group-hover:-translate-y-0.5 transition-transform duration-200" />
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
