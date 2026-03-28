import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useNotification } from '../../context/NotificationContext';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

export default function ResetPassword() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  
  const navigate = useNavigate();
  const { token } = useParams();
  const { addNotification } = useNotification();

  const newPassword = watch("newPassword", "");

  const calculateStrength = (pass) => {
    let score = 0;
    if (!pass) return score;
    if (pass.length > 7) score += 1;
    if (/[A-Z]/.test(pass)) score += 1;
    if (/[a-z]/.test(pass)) score += 1;
    if (/[0-9]/.test(pass)) score += 1;
    if (/[^A-Za-z0-9]/.test(pass)) score += 1;
    return score;
  };
  
  const strengthScore = calculateStrength(newPassword);
  
  const getStrengthBar = () => {
    const bars = [];
    for (let i = 0; i < 4; i++) {
        let bgColor = "bg-white/10";
        if (i < Math.min(strengthScore, 4)) {
            if (strengthScore <= 2) bgColor = "bg-pink-500 shadow-[0_0_10px_rgba(236,72,153,0.5)]";
            else if (strengthScore === 3) bgColor = "bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.5)]";
            else bgColor = "bg-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.6)]";
        }
        bars.push(<div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${bgColor}`} />);
    }
    return bars;
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setAuthError('');
    try {
      const api = (await import('../../api/axios')).default;
      const response = await api.post(`/user/reset-password/${token}`, {
        newPassword: data.newPassword,
        confirmPassword: data.confirmPassword
      });
      
      if (response && response.data && response.data.success) {
        addNotification('Password reset successfully. You can now log in.', 'success');
        navigate('/login');
      } else {
        setAuthError(response.data?.error || response.data?.message || 'Failed to reset password.');
      }
    } catch (err) {
      setAuthError('An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex items-center justify-center p-6 relative overflow-hidden">
      <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#0A0A0F_100%)] pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] bg-cyan-600/10 blur-[150px] rounded-full z-0 pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, type: 'spring' }}
        className="w-full max-w-md rounded-[2.5rem] bg-white/5 border border-white/10 backdrop-blur-2xl p-8 sm:p-12 shadow-2xl relative z-10"
      >
        <h2 className="text-4xl font-clash font-extrabold text-white mb-4">New Password</h2>
        <p className="text-gray-400 mb-10 font-medium">Create a strong new password for your account.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-3 relative">
            <Label htmlFor="newPassword" className="text-gray-300 text-sm font-bold tracking-wider uppercase ml-1">New Password</Label>
            <div className="relative">
              <Input 
                id="newPassword" 
                type={showPassword ? "text" : "password"} 
                className="bg-black/40 border-white/10 text-white focus-visible:ring-cyan-500 h-12 rounded-xl px-4 pr-12"
                {...register("newPassword", { 
                  required: "Password is required",
                  minLength: { value: 8, message: "Minimum 8 characters required" }
                })}
              />
              <button 
                type="button" 
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            
            <div className="flex gap-2 mt-4 px-1">
                {getStrengthBar()}
            </div>
            
            {errors.newPassword && <p className="text-pink-500 text-xs font-bold mt-1 ml-1">{errors.newPassword.message}</p>}
          </div>

          <div className="space-y-3 mt-8">
            <Label htmlFor="confirmPassword" className="text-gray-300 text-sm font-bold tracking-wider uppercase ml-1">Confirm Password</Label>
            <Input 
              id="confirmPassword" 
              type="password" 
              className="bg-black/40 border-white/10 text-white focus-visible:ring-cyan-500 h-12 rounded-xl px-4"
              {...register("confirmPassword", { 
                required: "Please confirm your password",
                validate: val => {
                  if (watch('newPassword') !== val) {
                    return "Passwords do not match";
                  }
                }
              })}
            />
            {errors.confirmPassword && <p className="text-pink-500 text-xs font-bold mt-1 ml-1">{errors.confirmPassword.message}</p>}
          </div>

          {authError && (
            <div className="p-4 rounded-xl bg-pink-500/10 border border-pink-500/20 flex items-start text-pink-400 text-sm mt-4">
              <AlertCircle size={18} className="mr-3 flex-shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full py-4 mt-8 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 text-white font-bold text-lg tracking-wide hover:opacity-90 transition-all disabled:opacity-50 shadow-[0_0_25px_rgba(6,182,212,0.4)] active:scale-[0.98]"
          >
            {isSubmitting ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto"></div>
            ) : "Save & Login"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
