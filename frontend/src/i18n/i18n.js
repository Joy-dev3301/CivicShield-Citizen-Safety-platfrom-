import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'CivicShield',
      appTagline: 'Citizen Safety Platform',
      common: {
        login: 'Login',
        logout: 'Logout',
        submit: 'Submit',
        cancel: 'Cancel'
      },
      nav: {
        public: 'PUBLIC SERVICES',
        citizen: 'CITIZEN PORTAL',
        operations: 'OPERATIONS & ADMIN',
        home: 'Home',
        map: 'Safety Map',
        directory: 'Emergency Directory',
        sos: 'SOS Request',
        track: 'Track Request',
        blood: 'Blood Bank',
        report: 'Report Hazard',
        myReports: 'My Reports',
        bloodNew: 'Request Blood',
        bloodMine: 'My Blood Activity',
        notifications: 'Notifications',
        staff: 'Staff Tasks',
        admin: 'Admin Analytics',
        manage: 'Management',
        bloodDisputes: 'Blood Disputes'
      }
    }
  },
  bn: {
    translation: {
      appName: 'সিভিকশিল্ড',
      appTagline: 'নাগরিক নিরাপত্তা প্ল্যাটফর্ম',
      common: {
        login: 'লগইন',
        logout: 'লগআউট',
        submit: 'জমা দিন',
        cancel: 'বাতিল'
      },
      nav: {
        public: 'জনসেবা',
        citizen: 'নাগরিক পোর্টাল',
        operations: 'অপারেশন ও অ্যাডমিন',
        home: 'হোম',
        map: 'নিরাপত্তা মানচিত্র',
        directory: 'জরুরি ডিরেক্টরি',
        sos: 'জরুরি SOS',
        track: 'অনুরোধ ট্র্যাক করুন',
        blood: 'ব্লাড ব্যাংক',
        report: 'সমস্যা রিপোর্ট করুন',
        myReports: 'আমার রিপোর্টসমূহ',
        bloodNew: 'রক্তের অনুরোধ',
        bloodMine: 'আমার রক্তদান তথ্য',
        notifications: 'নোটিফিকেশন',
        staff: 'স্টাফ টাস্ক',
        admin: 'অ্যাডমিন অ্যানালিটিক্স',
        manage: 'ম্যানেজমেন্ট',
        bloodDisputes: 'রক্তদান বিরোধ'
      }
    }
  }
};

i18n.use(initReactI18next).init({
  resources,
  lng: localStorage.getItem('lang') || 'bn',
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false
  }
});

export default i18n;