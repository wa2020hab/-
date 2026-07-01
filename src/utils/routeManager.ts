import { 
  Home, 
  Users, 
  Eye, 
  Layers, 
  GraduationCap, 
  Award, 
  Megaphone, 
  Phone, 
  Shield, 
  Search, 
  FileInput, 
  FileOutput, 
  LogIn, 
  Settings,
  Sparkles,
  ClipboardList,
  LayoutGrid,
  Info
} from 'lucide-react';

export interface PageConfig {
  id: string;
  name: string;
  icon: any;
  category: 'primary' | 'document' | 'account' | 'hidden';
  slug: string; // Dynamic or set explicitly
  badgeKey?: 'incomingCount' | 'pendingStudentsCount';
  badgeColor?: string;
  permissionsKey?: 'manageStaff' | 'manageStudents' | 'manageDocuments' | 'manageSettings' | 'manageSupervisors';
  showOnlyWhenLoggedOut?: boolean;
  isCustom?: boolean; // True for dynamically added pages
  customContent?: string; // Markdown or HTML description for dynamic pages
}

// Convert any title to a clean SEO slug
export function titleToSlug(title: string): string {
  if (!title) return '';
  
  const titleLower = title.toLowerCase().trim();
  
  // Handled specific expected overrides per user prompt
  if (titleLower === 'home' || titleLower === 'الرئيسية') return '/home';
  if (titleLower === 'ai assistant') return '/ai-assistant';
  if (titleLower === 'exam cameras') return '/exam-cameras';
  if (titleLower === 'student dashboard' || titleLower === 'تسجيل الطلبة') return '/student-dashboard';
  
  // Format Arabic & English clean slugs
  let clean = title
    .trim()
    .replace(/[\s\t\n]+/g, '-') // Convert spaces into dashes
    .replace(/\/+/g, '-')       // Convert slashes into dashes
    .replace(/[\\#@$%^&*()+=\[\]{};:'",.<>?~`|!]/g, ''); // Clear special characters
  
  // Deduplicate dashes and clear trailing/leading ones
  clean = clean.replace(/-+/g, '-').replace(/^-+|-+$/g, '');
  
  return '/' + (clean.toLowerCase() || 'page');
}

// Static definition of all core system pages
export const systemPages: Omit<PageConfig, 'slug'>[] = [
  { id: 'dashboard', name: 'الرئيسية', icon: Home, category: 'primary' },
  { id: 'about', name: 'عن الكلية', icon: Info, category: 'primary' },
  { id: 'staff', name: 'الكادر الوظيفي', icon: Users, category: 'primary', permissionsKey: 'manageStaff' },
  { id: 'vision', name: 'الرؤية والرسالة', icon: Eye, category: 'primary' },
  { id: 'services', name: 'الخدمات', icon: Layers, category: 'primary' },
  { id: 'division-tasks', name: 'مهام الشعبة', icon: ClipboardList, category: 'primary' },
  { id: 'division-units', name: 'وحدات الشعبة', icon: LayoutGrid, category: 'primary' },
  { id: 'student-registration', name: 'تسجيل الطلبة', icon: GraduationCap, category: 'primary', badgeKey: 'pendingStudentsCount', badgeColor: 'bg-blue-500', permissionsKey: 'manageStudents' },
  { id: 'accreditation', name: 'الاعتماد المؤسسي', icon: Award, category: 'primary' },
  { id: 'announcements', name: 'الإعلانات والأخبار', icon: Megaphone, category: 'primary' },
  { id: 'contact-us', name: 'مواقع التواصل الاجتماعي', icon: Phone, category: 'primary' },
  { id: 'supervisors', name: 'المشرفون والصلاحيات', icon: Shield, category: 'primary', permissionsKey: 'manageSupervisors' },
  { id: 'search', name: 'البحث الشامل', icon: Search, category: 'hidden' },
  { id: 'announcement-detail', name: 'تفاصيل الإعلان', icon: Megaphone, category: 'hidden' },
  { id: 'incoming', name: 'الكتب الواردة', icon: FileInput, category: 'document', badgeKey: 'incomingCount', badgeColor: 'bg-red-500', permissionsKey: 'manageDocuments' },
  { id: 'outgoing', name: 'الكتب الصادرة', icon: FileOutput, category: 'document', permissionsKey: 'manageDocuments' },
  { id: 'login', name: 'تسجيل الدخول', icon: LogIn, category: 'account', showOnlyWhenLoggedOut: true },
  { id: 'settings', name: 'إعدادات المنصة', icon: Settings, category: 'account', permissionsKey: 'manageSettings' }
];

// Load dynamic user-created pages saved in localStorage or synced global settings
export function getCustomPages(): PageConfig[] {
  try {
    const settingsStr = localStorage.getItem('huda_settings');
    if (settingsStr) {
      const settings = JSON.parse(settingsStr);
      if (settings.customPages && settings.customPages.length > 0) {
        return settings.customPages.map((p: any) => ({
          ...p,
          icon: Sparkles, // Dynamic pages receive a beautiful sparkles icon
          slug: p.slug || titleToSlug(p.name)
        }));
      }
    }
  } catch (e) {
    console.error('Failed to parse custom pages from settings', e);
  }

  try {
    const local = localStorage.getItem('huda_custom_pages');
    if (local) {
      const parsed = JSON.parse(local);
      return parsed.map((p: any) => ({
        ...p,
        icon: Sparkles, // Dynamic pages receive a beautiful sparkles icon
        slug: p.slug || titleToSlug(p.name)
      }));
    }
  } catch (e) {
    console.error('Failed to parse custom pages from local storage', e);
  }
  return [];
}

// Save dynamic user-created page
export function saveCustomPage(name: string, content: string): PageConfig {
  const current = getCustomPages();
  const id = 'custom-' + Date.now();
  const slug = titleToSlug(name);
  
  const newPage: PageConfig = {
    id,
    name,
    icon: Sparkles,
    category: 'primary', // Appears in main primary navigation automatically!
    slug,
    isCustom: true,
    customContent: content
  };
  
  localStorage.setItem('huda_custom_pages', JSON.stringify([...current, newPage]));
  return newPage;
}

// Delete custom page
export function deleteCustomPage(id: string) {
  const current = getCustomPages();
  const filtered = current.filter(p => p.id !== id);
  localStorage.setItem('huda_custom_pages', JSON.stringify(filtered));
}

// Get all active pages (combining system & custom pages)
export function getAllPages(): PageConfig[] {
  const sys = systemPages.map(p => {
    let slug = '';
    // Preserve requested overrides
    if (p.id === 'dashboard') slug = '/home';
    else if (p.id === 'student-registration') slug = '/student-dashboard';
    else slug = titleToSlug(p.name);
    
    return {
      ...p,
      slug
    } as PageConfig;
  });
  
  const custom = getCustomPages();
  const combined = [...sys, ...custom];

  try {
    const settingsStr = localStorage.getItem('huda_settings');
    if (settingsStr) {
      const settings = JSON.parse(settingsStr);
      const pageCustomizations = settings.pageCustomizations;
      if (pageCustomizations) {
        combined.sort((a, b) => {
          const orderA = pageCustomizations[a.id]?.sortOrder ?? 100;
          const orderB = pageCustomizations[b.id]?.sortOrder ?? 100;
          if (orderA !== orderB) {
            return orderA - orderB;
          }
          // Preserve systemPages default relative order or custom creation order
          return 0;
        });
      }
    }
  } catch (e) {
    console.error('Error sorting pages based on sortOrder', e);
  }

  return combined;
}

// Resolve current component page details by decoded path
export function getPageByPath(path: string): PageConfig | undefined {
  const decodedPath = decodeURIComponent(path).trim().toLowerCase();
  const allPages = getAllPages();
  
  // exact match
  let match = allPages.find(p => p.slug.toLowerCase() === decodedPath);
  if (match) return match;
  
  // handle blank path/root to home page
  if (decodedPath === '/' || decodedPath === '') {
    return allPages.find(p => p.id === 'dashboard');
  }
  
  return undefined;
}
