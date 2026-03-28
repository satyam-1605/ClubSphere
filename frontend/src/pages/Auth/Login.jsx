import React, { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Github, AlertTriangle, ArrowLeft, Mail, Lock, CheckCircle2, GraduationCap } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Toaster, toast } from 'sonner';
import { useAuth } from '../../context/AuthContext';
import { useNotification } from '../../context/NotificationContext';
import { Input } from '../../components/ui/input';

// 3D Animated Orbs (max radius 0.25)
const AnimatedSphere = ({ position, color, speed, scale, opacity }) => {
  const meshRef = useRef();
  const timeRef = useRef(0);
  useFrame((state, delta) => {
    if (!meshRef.current) return;
    timeRef.current += delta;
    meshRef.current.position.y = position[1] + Math.sin(timeRef.current * speed) * 0.4;
    meshRef.current.rotation.x = timeRef.current * 0.2;
    meshRef.current.rotation.y = timeRef.current * 0.3;
  });
  return (
    <mesh position={position} ref={meshRef} scale={scale}>
      <sphereGeometry args={[1, 32, 32]} />
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={0.8}
        roughness={0.2}
        metalness={0.8}
        wireframe={true}
        transparent
        opacity={opacity}
      />
    </mesh>
  );
};

export default function Login() {
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [oAuthLoading, setOAuthLoading] = useState(null);

  const navigate = useNavigate();
  const { login } = useAuth();
  const { addNotification } = useNotification();

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    setAuthError('');
    try {
      const api = (await import('../../api/axios')).default;
      const response = await api.post('/user/login', data);

      if (response && response.data && response.data.success) {
        const user = response.data.data ? response.data.data.user : response.data.user;
        login(user);
        toast.success('Successfully signed in!', { icon: <CheckCircle2 className="text-green-500" /> });
        addNotification('Successfully logged in!', 'success');
        localStorage.setItem('lastVisited', 'true');

        setTimeout(() => {
          if (user.role === 'student') navigate('/dashboard');
          else if (user.role === 'club_admin') navigate('/club-admin');
          else if (user.role === 'college_admin') navigate('/admin');
          else navigate('/');
        }, 800);
      } else {
        const errMsg = response?.data?.error || response?.data?.message || 'Invalid credentials.';
        setAuthError(errMsg);
      }
    } catch (err) {
      setAuthError(err.response?.data?.error || err.response?.data?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOAuth = (provider) => {
    setOAuthLoading(provider);
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:4000';
    window.location.href = `${apiUrl}/user/${provider}`;
  };

  const handleResendVerification = async () => {
    try {
      const email = watch("email");
      if (!email) return toast.error("Please enter your email first.");

      // Re-trigger registration to resend verification email
      const api = (await import('../../api/axios')).default;
      const res = await api.post('/user/forgot-password', { email });
      if (res.data && res.data.success) toast.success("Check your email for verification instructions!");
      else toast.error(res.data?.error || "Failed to resend. Please try registering again.");
    } catch (err) {
      toast.error("Please try registering again to receive a new verification email.");
    }
  };

  const shakeAnimation = {
    shake: { x: [0, -8, 8, -8, 8, 0], transition: { duration: 0.4 } }
  };

  const slideLeft = {
    hidden: { x: -40, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };
  const slideRight = {
    hidden: { x: 60, opacity: 0 },
    visible: { x: 0, opacity: 1, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const isVerifyError = authError?.toLowerCase().includes('verify') || authError?.toLowerCase().includes('verified');

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex flex-col lg:flex-row overflow-x-hidden relative">
      <Toaster position="top-right" theme="dark" />

      {/* Background Overlays */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E")' }}
      />
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
      />

      {/* LEFT SIDE: Visual Branding */}
      <motion.div
        initial="hidden" animate="visible" variants={slideLeft}
        className="w-full lg:w-[45%] min-h-[400px] lg:min-h-screen relative flex flex-col justify-center p-8 lg:p-12 border-b lg:border-b-0 lg:border-r border-white/10 overflow-hidden"
      >
        {/* Static CSS Glows */}
        <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-violet-600 rounded-full blur-[150px] opacity-12 pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-cyan-500 rounded-full blur-[150px] opacity-10 pointer-events-none" />

        {/* 3D Orbs - Only in background corners, hidden on mobile */}
        <div className="absolute inset-0 z-0 pointer-events-none hidden md:block">
          <Canvas camera={{ position: [0, 0, 8], fov: 60 }} dpr={[1, 2]}>
            <ambientLight intensity={0.5} />
            <directionalLight position={[5, 10, 5]} intensity={1} />
            <AnimatedSphere position={[5, 4, -4]} color="#7C3AED" speed={1.1} scale={0.25} opacity={0.5} />
            <AnimatedSphere position={[-5, -4, -4]} color="#EC4899" speed={0.9} scale={0.25} opacity={0.5} />
          </Canvas>
        </div>

        {/* Core Hero Content */}
        <div className="relative z-10 w-full text-center mt-auto mb-auto">
          <motion.h1
            initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.6 }}
            className="text-6xl md:text-8xl font-black mb-4 flex items-center justify-center gap-3 w-fit mx-auto"
          >
            <span className="bg-[length:200%_auto] bg-clip-text text-transparent bg-gradient-to-r from-violet-500 via-cyan-400 to-pink-500 animate-[gradient_4s_linear_infinite] drop-shadow-[0_0_20px_rgba(124,58,237,0.5)]">
              ClubSphere
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 1 }}
            className="text-lg text-white/60 mb-10 font-medium tracking-wide"
          >
            Your Campus. Your Community. One Sphere.
          </motion.p>

          {/* Horizontal Feature Pills */}
          <div className="flex flex-row flex-wrap justify-center gap-3">
            {["🎯 Discover Clubs", "📅 Track Events", "🔔 Get Reminders"].map((pill, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + (i * 0.1) }}
                whileHover={{ y: -2 }}
                className="bg-white/8 backdrop-blur-sm border border-white/15 rounded-full px-4 py-2 text-sm text-white/80 cursor-default transition-all duration-300 hover:border-violet-400 hover:shadow-[0_0_15px_rgba(124,58,237,0.4)]"
              >
                {pill}
              </motion.div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-6 left-6 z-20 flex items-center gap-2 text-white/40 text-xs border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-sm">
          <GraduationCap size={16} /> Manipal University
        </div>
      </motion.div>

      {/* RIGHT SIDE: Form Context */}
      <div className="flex-1 w-full lg:w-[55%] flex flex-col items-center justify-center p-6 lg:p-12 relative z-20 min-h-screen overflow-y-auto">
        <motion.div initial="hidden" animate="visible" variants={slideRight} className="w-full max-w-[440px] relative my-auto py-12">

          {/* Subtly rotated Gradient Border Wrap */}
          <div className="relative p-[1px] rounded-3xl overflow-hidden group">
            <div className="absolute inset-0 bg-[length:200%_auto] animate-[gradient_8s_linear_infinite]" style={{ backgroundImage: "linear-gradient(45deg, #7C3AED, #06B6D4, #EC4899, #7C3AED)" }} />

            <div className="relative z-10 w-full rounded-3xl bg-gray-950/95 backdrop-blur-2xl p-10" style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}>

              <button onClick={() => navigate('/')} className="absolute -top-14 left-0 flex items-center text-white/40 hover:text-white/70 transition-colors text-sm font-medium group">
                <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Home
              </button>

              <div className="mb-8">
                <h2 className="text-4xl font-bold text-white mb-2 tracking-wide">Sign In</h2>
                <p className="text-white/60">Welcome back to ClubSphere</p>
                <div className="h-px w-12 bg-white/10 mt-4" />
              </div>

              {/* Warning Verify Email Banner */}
              <AnimatePresence>
                {isVerifyError && (
                  <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="mb-6 p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex flex-col text-yellow-400 text-sm">
                    <div className="flex items-center">
                      <AlertTriangle size={18} className="mr-3 flex-shrink-0" />
                      <span>Please verify your email.</span>
                    </div>
                    <button type="button" onClick={handleResendVerification} className="mt-2 self-end font-bold hover:text-yellow-300 transition-colors">
                      Resend verification →
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <motion.div variants={shakeAnimation} animate={errors.email || (authError && !isVerifyError) ? "shake" : ""}>
                  <div className="relative group/input">
                    <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${errors.email || (authError && !isVerifyError) ? 'text-red-500' : 'text-white/30 group-focus-within/input:text-violet-500'}`} />
                    <Input
                      id="email" type="email" placeholder="learner@manipal.edu"
                      className={`w-full bg-white/5 border border-white/10 rounded-xl h-[52px] pl-12 pr-4 text-white placeholder:text-white/25 transition-all duration-200 focus-visible:ring-0 focus-visible:border-violet-500 focus-visible:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 ${errors.email || (authError && !isVerifyError) ? 'border-red-500 focus-visible:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : ''}`}
                      {...register("email", { required: "Email is required" })}
                    />
                  </div>
                  <AnimatePresence>
                    {errors.email && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.email.message}</motion.p>}
                  </AnimatePresence>
                </motion.div>

                <motion.div variants={shakeAnimation} animate={errors.password || (authError && !isVerifyError) ? "shake" : ""}>
                  <div className="relative group/input">
                    <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${errors.password || (authError && !isVerifyError) ? 'text-red-500' : 'text-white/30 group-focus-within/input:text-violet-500'}`} />
                    <Input
                      id="password" type={showPassword ? "text" : "password"} placeholder="••••••••"
                      className={`w-full bg-white/5 border border-white/10 rounded-xl h-[52px] pl-12 pr-12 text-white placeholder:text-white/25 transition-all duration-200 focus-visible:ring-0 focus-visible:border-violet-500 focus-visible:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 ${errors.password || (authError && !isVerifyError) ? 'border-red-500 focus-visible:border-red-500 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : ''}`}
                      {...register("password", { required: "Password is required" })}
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  <AnimatePresence>
                    {errors.password && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.password.message}</motion.p>}
                  </AnimatePresence>

                  {/* Inline standard Error slides down below password field */}
                  <AnimatePresence>
                    {authError && !isVerifyError && (
                      <motion.div initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} exit={{ opacity: 0, y: -5, height: 0 }} className="text-red-500 text-xs font-bold mt-2 ml-1">
                        {authError}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                <div className="flex justify-end mt-2">
                  <Link to="/forgot-password" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
                    Forgot password?
                  </Link>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  type="submit" disabled={isSubmitting}
                  className="w-full h-[52px] mt-4 rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-500 text-white font-bold tracking-wide relative overflow-hidden group transition-all disabled:opacity-50 disabled:grayscale"
                >
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-300 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)] -skew-x-[30deg] animate-[shimmer_2s_infinite]" />
                  <div className="relative z-10 flex items-center justify-center">
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                        Signing in...
                      </>
                    ) : "Sign In"}
                  </div>
                </motion.button>
              </form>

              <div className="mt-8 flex items-center gap-4">
                <div className="flex-1 h-px bg-white/10" />
                <span className="text-white/30 text-xs tracking-widest font-bold">OR CONTINUE WITH</span>
                <div className="flex-1 h-px bg-white/10" />
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <button
                  onClick={() => handleOAuth('google')} disabled={oAuthLoading}
                  className="flex items-center justify-center gap-3 h-[48px] rounded-xl border border-white/10 bg-white/5 hover:border-red-500/50 hover:shadow-[0_0_15px_rgba(234,67,53,0.3)] transition-all duration-200 text-sm font-bold text-white group disabled:opacity-50"
                >
                  {oAuthLoading === 'google' ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" /><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
                  )}
                  Google
                </button>
                <button
                  onClick={() => handleOAuth('github')} disabled={oAuthLoading}
                  className="flex items-center justify-center gap-3 h-[48px] rounded-xl border border-white/10 bg-white/5 hover:border-white/30 hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] transition-all duration-200 text-sm font-bold text-white group disabled:opacity-50"
                >
                  {oAuthLoading === 'github' ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (
                    <Github className="w-4 h-4 text-white" />
                  )}
                  GitHub
                </button>
              </div>

              <div className="mt-8 flex justify-center items-center text-sm font-medium">
                <p className="text-white/50">Don't have an account?</p>
                <button onClick={() => navigate('/register')} className=" ml-2 bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400 font-bold hover:opacity-80 transition-opacity cursor-pointer">
                  Create an account
                </button>
              </div>

            </div>
          </div>
        </motion.div>
      </div>

      <style>{`
        @keyframes shimmer {
            0% { transform: translateX(-100%) skewX(-30deg); }
            100% { transform: translateX(200%) skewX(-30deg); }
        }
        @keyframes gradient {
            0% { background-position: 0% 50%; }
            100% { background-position: 200% 50%; }
        }
      `}</style>
    </div>
  );
}
