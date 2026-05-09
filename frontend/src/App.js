import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider } from '@/context/AuthContext';
import ProtectedRoute from '@/components/ProtectedRoute';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import Landing from '@/pages/Landing';
import TextSummary from '@/pages/TextSummary';
import VideoGenerator from '@/pages/VideoGenerator';
import FaceEmotion from '@/pages/FaceEmotion';
import Resources from '@/pages/Resources';
import Specialists from '@/pages/Specialists';
import MoodTracker from '@/pages/MoodTracker';
import HabitTracker from '@/pages/HabitTracker';
import Chat from '@/pages/Chat';
import Assessment from '@/pages/Assessment';
import Report from '@/pages/Report';
import RecoveryPath from '@/pages/RecoveryPath';
import ProgressReport from '@/pages/ProgressReport';
import FinalReport from '@/pages/FinalReport';
import '@/App.css';

function P({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

function App() {
  return (
    <div className="App min-h-screen bg-white dark:bg-slate-900 transition-colors">
      <AuthProvider>
        <BrowserRouter>
          <Navbar />
          <Toaster position="top-center" richColors />
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/assessment" element={<P><Assessment /></P>} />
            <Route path="/report" element={<P><Report /></P>} />
            <Route path="/recovery-path" element={<P><RecoveryPath /></P>} />
            <Route path="/progress-report" element={<P><ProgressReport /></P>} />
            <Route path="/final-report" element={<P><FinalReport /></P>} />
            <Route path="/summary" element={<P><TextSummary /></P>} />
            <Route path="/video" element={<P><VideoGenerator /></P>} />
            <Route path="/emotion" element={<P><FaceEmotion /></P>} />
            <Route path="/resources" element={<Resources />} />
            <Route path="/specialists" element={<Specialists />} />
            <Route path="/mood" element={<P><MoodTracker /></P>} />
            <Route path="/habits" element={<P><HabitTracker /></P>} />
            <Route path="/chat" element={<P><Chat /></P>} />
          </Routes>
          <Footer />
        </BrowserRouter>
      </AuthProvider>
    </div>
  );
}

export default App;
