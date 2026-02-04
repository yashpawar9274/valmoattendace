import React, { createContext, useContext, useState, useEffect } from "react";

type Language = "en" | "hi";

interface Translations {
  [key: string]: {
    en: string;
    hi: string;
  };
}

const translations: Translations = {
  // Auth
  login: { en: "Login", hi: "लॉगिन" },
  signup: { en: "Sign Up", hi: "साइन अप" },
  email: { en: "Email", hi: "ईमेल" },
  password: { en: "Password", hi: "पासवर्ड" },
  fullName: { en: "Full Name", hi: "पूरा नाम" },
  forgotPassword: { en: "Forgot Password?", hi: "पासवर्ड भूल गए?" },
  noAccount: { en: "Don't have an account?", hi: "खाता नहीं है?" },
  hasAccount: { en: "Already have an account?", hi: "पहले से खाता है?" },
  
  // Dashboard
  dashboard: { en: "Dashboard", hi: "डैशबोर्ड" },
  attendance: { en: "Attendance", hi: "उपस्थिति" },
  staff: { en: "Staff", hi: "स्टाफ" },
  leaves: { en: "Leaves", hi: "छुट्टियाँ" },
  salary: { en: "Salary", hi: "वेतन" },
  routes: { en: "Routes", hi: "मार्ग" },
  reports: { en: "Reports", hi: "रिपोर्ट" },
  settings: { en: "Settings", hi: "सेटिंग्स" },
  profile: { en: "Profile", hi: "प्रोफ़ाइल" },
  notifications: { en: "Notifications", hi: "सूचनाएं" },
  logout: { en: "Logout", hi: "लॉगआउट" },
  
  // Common
  welcome: { en: "Welcome", hi: "स्वागत है" },
  totalStaff: { en: "Total Staff", hi: "कुल स्टाफ" },
  presentToday: { en: "Present Today", hi: "आज उपस्थित" },
  absentToday: { en: "Absent Today", hi: "आज अनुपस्थित" },
  onLeave: { en: "On Leave", hi: "छुट्टी पर" },
  lateArrivals: { en: "Late Arrivals", hi: "देर से आगमन" },
  pendingSalary: { en: "Pending Salary", hi: "लंबित वेतन" },
  
  // Attendance
  checkIn: { en: "Check In", hi: "चेक इन" },
  checkOut: { en: "Check Out", hi: "चेक आउट" },
  present: { en: "Present", hi: "उपस्थित" },
  absent: { en: "Absent", hi: "अनुपस्थित" },
  late: { en: "Late", hi: "देरी" },
  halfDay: { en: "Half Day", hi: "आधा दिन" },
  
  // Staff roles
  driver: { en: "Driver", hi: "ड्राइवर" },
  helper: { en: "Helper", hi: "हेल्पर" },
  officeStaff: { en: "Office Staff", hi: "ऑफिस स्टाफ" },
  
  // User roles
  admin: { en: "Admin", hi: "एडमिन" },
  supervisor: { en: "Supervisor", hi: "सुपरवाइजर" },
  staffRole: { en: "Staff", hi: "स्टाफ" },
  
  // Shifts
  morningShift: { en: "Morning Shift", hi: "सुबह की पारी" },
  dayShift: { en: "Day Shift", hi: "दिन की पारी" },
  nightShift: { en: "Night Shift", hi: "रात की पारी" },
  
  // Actions
  save: { en: "Save", hi: "सहेजें" },
  cancel: { en: "Cancel", hi: "रद्द करें" },
  edit: { en: "Edit", hi: "संपादित करें" },
  delete: { en: "Delete", hi: "हटाएं" },
  add: { en: "Add", hi: "जोड़ें" },
  search: { en: "Search", hi: "खोजें" },
  filter: { en: "Filter", hi: "फ़िल्टर" },
  export: { en: "Export", hi: "निर्यात" },
  apply: { en: "Apply", hi: "आवेदन करें" },
  approve: { en: "Approve", hi: "स्वीकृत करें" },
  reject: { en: "Reject", hi: "अस्वीकार करें" },
  
  // Months
  january: { en: "January", hi: "जनवरी" },
  february: { en: "February", hi: "फ़रवरी" },
  march: { en: "March", hi: "मार्च" },
  april: { en: "April", hi: "अप्रैल" },
  may: { en: "May", hi: "मई" },
  june: { en: "June", hi: "जून" },
  july: { en: "July", hi: "जुलाई" },
  august: { en: "August", hi: "अगस्त" },
  september: { en: "September", hi: "सितंबर" },
  october: { en: "October", hi: "अक्टूबर" },
  november: { en: "November", hi: "नवंबर" },
  december: { en: "December", hi: "दिसंबर" },
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem("language");
    return (saved as Language) || "en";
  });

  useEffect(() => {
    localStorage.setItem("language", language);
  }, [language]);

  const t = (key: string): string => {
    if (translations[key]) {
      return translations[key][language];
    }
    return key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
