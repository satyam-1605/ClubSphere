import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';

export default function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { addNotification } = useNotification();
  
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    let mounted = true;
    
    const verifyToken = async () => {
      try {
        const api = (await import('../../api/axios')).default;
        const response = await api.get(`/user/verify-email/${token}`);
        
        if (!mounted) return;
        
        if (response && response.data && response.data.success) {
          setStatus('success');
          addNotification('Email verified successfully! You can now login.', 'success');
          
          setTimeout(() => {
            if (mounted) navigate('/login');
          }, 3500);
        } else {
          setStatus('error');
          setErrorMessage(response?.data?.error || response?.data?.message || 'Verification link failed or expired.');
        }
      } catch (err) {
        if (!mounted) return;
        setStatus('error');
        setErrorMessage('An unexpected error occurred during verification.');
      }
    };

    verifyToken();
    
    return () => { mounted = false; };
  }, [token, navigate, addNotification]);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#0A0A0F_100%)] pointer-events-none"></div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', duration: 0.6 }}
        className="w-full max-w-md rounded-[3rem] bg-white/5 border border-white/10 backdrop-blur-3xl p-12 shadow-2xl relative z-10 text-center flex flex-col items-center min-h-[400px] justify-center"
      >
        {status === 'loading' && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex flex-col items-center"
          >
            <div className="w-24 h-24 mb-10 border-[6px] border-white/10 border-t-violet-500 rounded-full animate-spin shadow-[0_0_30px_rgba(124,58,237,0.4)]"></div>
            <h2 className="text-3xl font-clash font-extrabold text-white mb-4">Verifying Email</h2>
            <p className="text-gray-400 font-medium">Please wait while we confirm your details...</p>
          </motion.div>
        )}

        {status === 'success' && (
          <motion.div 
            initial={{ scale: 0 }} 
            animate={{ scale: 1 }} 
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="flex flex-col items-center"
          >
            <div className="w-32 h-32 mb-8 rounded-full bg-cyan-500/20 flex items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.4)] relative">
              <div className="absolute inset-0 rounded-full border border-cyan-400/50 animate-ping opacity-50"></div>
              <CheckCircle2 size={64} className="text-cyan-400 relative z-10" />
            </div>
            <h2 className="text-4xl font-clash font-extrabold text-white mb-4">Verified!</h2>
            <p className="text-gray-400 mb-8 font-medium">Your account has been verified. Redirecting you to login shortly...</p>
          </motion.div>
        )}

        {status === 'error' && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }} 
            animate={{ scale: 1, opacity: 1 }}
            className="flex flex-col items-center"
          >
            <div className="w-28 h-28 mb-8 rounded-full bg-pink-500/10 flex items-center justify-center shadow-[0_0_40px_rgba(236,72,153,0.3)]">
              <XCircle size={56} className="text-pink-500" />
            </div>
            <h2 className="text-4xl font-clash font-extrabold text-white mb-4">Verification Failed</h2>
            <p className="text-gray-400 mb-10 max-w-sm font-medium">{errorMessage}</p>
            <button 
              onClick={() => navigate('/login')}
              className="px-8 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold tracking-wide transition-all border border-white/10 active:scale-95"
            >
              Back to Login
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
