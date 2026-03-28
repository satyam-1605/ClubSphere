import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

export default function ForgotPassword() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState(null); 
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setStatus(null);
    try {
      const api = (await import('../../api/axios')).default;
      const response = await api.post('/user/forgot-password', data);
      
      if (response && response.data && response.data.success) {
        setStatus({ 
          type: 'success', 
          message: 'If an account exists for that email, a password reset link has been sent.' 
        });
      } else {
        setStatus({ type: 'error', message: response.data?.error || response.data?.message || 'Failed to request reset.' });
      }
    } catch (err) {
      setStatus({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#0A0A0F_100%)] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-violet-600/20 blur-[150px] rounded-full z-0 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="w-full max-w-md rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-2xl p-8 sm:p-12 shadow-2xl relative z-10"
      >
        <button 
          onClick={() => navigate('/login')}
          className="flex items-center text-gray-400 hover:text-white transition-colors mb-8 text-xs font-bold tracking-widest uppercase group"
        >
          <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </button>

        <h2 className="text-4xl font-clash font-extrabold text-white mb-4">Reset Password</h2>
        <p className="text-gray-400 mb-8 font-medium">Enter your email address to receive a password reset link.</p>

        {status?.type === 'success' ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center text-center p-8 bg-white/5 rounded-3xl border border-white/10"
          >
            <div className="w-20 h-20 bg-cyan-500/20 rounded-full flex items-center justify-center mb-6 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
              <CheckCircle2 size={40} className="text-cyan-400" />
            </div>
            <p className="text-white text-lg font-medium leading-relaxed">{status.message}</p>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-3">
              <Label htmlFor="email" className="text-gray-300 text-sm font-bold tracking-wider uppercase ml-1">Email Address</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="learner@manipal.edu"
                className="bg-black/40 border-white/10 text-white placeholder:text-gray-600 focus-visible:ring-violet-500 h-12 rounded-xl px-4"
                {...register("email", { required: "Email is required" })}
              />
              {errors.email && <p className="text-pink-500 text-xs font-bold mt-1 ml-1">{errors.email.message}</p>}
            </div>

            {status?.type === 'error' && (
              <div className="p-4 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-start text-pink-400 text-sm">
                <AlertCircle size={18} className="mr-3 flex-shrink-0" />
                <span>{status.message}</span>
              </div>
            )}

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full py-4 mt-4 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-bold text-lg tracking-wide hover:opacity-90 transition-all disabled:opacity-50 shadow-[0_0_25px_rgba(124,58,237,0.4)] hover:shadow-[0_4px_30px_rgba(6,182,212,0.5)] active:scale-[0.98]"
            >
              {isSubmitting ? (
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
              ) : "Send Reset Link"}
            </button>
          </form>
        )}
      </motion.div>
    </div>
  );
}
