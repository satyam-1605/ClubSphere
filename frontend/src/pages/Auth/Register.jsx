import React, { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, CheckCircle2, AlertTriangle, ArrowLeft, ArrowRight, User, Mail, Lock, Hash, GraduationCap, Building, Calendar } from 'lucide-react';
import { Canvas, useFrame } from '@react-three/fiber';
import confetti from 'canvas-confetti';
import { Toaster } from 'sonner';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';

// Exact same AnimatedSphere as Login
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

const drawVariants = {
  hidden: { pathLength: 0, opacity: 0 },
  visible: {
    pathLength: 1,
    opacity: 1,
    transition: { pathLength: { type: "spring", duration: 1.5, bounce: 0 }, opacity: { duration: 0.2 } }
  }
};

const INTERESTS = [
  { id: "programming", label: "Programming", icon: "💻" },
  { id: "ai_ml", label: "AI & ML", icon: "🤖" },
  { id: "web_dev", label: "Web Dev", icon: "🌐" },
  { id: "cybersecurity", label: "Cybersecurity", icon: "🛡️" },
  { id: "robotics", label: "Robotics", icon: "🦾" },
  { id: "iot", label: "IoT", icon: "📡" },
  { id: "data_science", label: "Data Science", icon: "📊" },
  { id: "design", label: "Design", icon: "🎨" },
  { id: "music", label: "Music", icon: "🎵" },
  { id: "dance", label: "Dance", icon: "💃" },
  { id: "drama", label: "Drama", icon: "🎭" },
  { id: "photography", label: "Photography", icon: "📸" },
  { id: "sports", label: "Sports", icon: "⚽" },
  { id: "gaming", label: "Gaming", icon: "🎮" },
  { id: "entrepreneurship", label: "Entrepreneurship", icon: "💡" },
  { id: "social_work", label: "Social Work", icon: "🤝" }
];

const DEPARTMENTS = [
  "CSE", "CSE-AIML", "CSE-DS", "CSE-Cyber Security", "ECE",
  "Mechanical", "Civil", "Electrical", "Biotechnology", "Other"
];

const YEARS = ["1", "2", "3", "4", "5"];

const STEP_LABELS = ["Basics", "Academics", "Interests"];

export default function Register() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [direction, setDirection] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  const [completedSteps, setCompletedSteps] = useState([]);

  const navigate = useNavigate();
  const { register, handleSubmit, watch, trigger, setValue, formState: { errors } } = useForm({
    defaultValues: { interests: [] },
    mode: "onChange"
  });

  const watchPassword = watch("password", "");
  const selectedInterests = watch("interests", []);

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

  const strengthScore = calculateStrength(watchPassword);

  const getPasswordStrengthDisplay = () => {
    const bars = [];
    let label = "Weak";
    let textColor = "text-red-500";

    if (strengthScore > 2 && strengthScore < 4) {
      label = "Medium";
      textColor = "text-yellow-400";
    } else if (strengthScore >= 4) {
      label = "Strong";
      textColor = "text-green-500";
    }

    for (let i = 0; i < 4; i++) {
      let bgColor = "bg-white/10";
      if (i < Math.min(strengthScore, 4)) {
        if (strengthScore <= 2) bgColor = "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]";
        else if (strengthScore === 3) bgColor = "bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.5)]";
        else bgColor = "bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]";
      }
      bars.push(<div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${bgColor}`} />);
    }

    return (
      <div className="flex flex-col gap-1.5 mt-2 px-1">
        <div className="flex gap-2 w-full">{bars}</div>
        {watchPassword && <span className={`text-xs font-bold tracking-widest uppercase text-right w-full ${textColor}`}>{label}</span>}
      </div>
    );
  };

  const nextStep = async () => {
    let fieldsToValidate = [];
    if (step === 1) fieldsToValidate = ['name', 'email', 'password'];
    if (step === 2) fieldsToValidate = ['yearOfStudy', 'department', 'enrollmentNumber'];

    const isStepValid = await trigger(fieldsToValidate);
    if (isStepValid) {
      if (!completedSteps.includes(step)) {
        setCompletedSteps(prev => [...prev, step]);
      }
      setDirection(1);
      setStep((prev) => prev + 1);
    }
  };

  const prevStep = () => {
    setDirection(-1);
    setStep((prev) => prev - 1);
  };

  const toggleInterest = (interestId) => {
    const current = [...selectedInterests];
    const index = current.indexOf(interestId);
    if (index > -1) current.splice(index, 1);
    else current.push(interestId);
    setValue("interests", current, { shouldValidate: true });
  };

  const onSubmit = async (data) => {
    if (step !== 3) return;
    setIsSubmitting(true);
    setAuthError('');
    try {
      const api = (await import('../../api/axios')).default;
      const payload = {
        name: data.name,
        email: data.email,
        password: data.password,
        yearOfStudy: parseInt(data.yearOfStudy, 10),
        department: data.department,
        enrollmentNumber: data.enrollmentNumber ? data.enrollmentNumber.toUpperCase() : undefined,
        interests: data.interests
      };

      const response = await api.post('/user/register', payload);

      if (response && response.data && response.data.success) {
        setIsSuccess(true);
        triggerConfetti();
      } else {
        setAuthError(response.data?.error || response.data?.message || 'Failed to register account.');
      }
    } catch (err) {
      setAuthError(err.response?.data?.error || err.response?.data?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };
    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) return clearInterval(interval);
      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  };

  const slideVariants = {
    enter: (direction) => ({ x: direction > 0 ? 60 : -60, opacity: 0 }),
    center: { zIndex: 1, x: 0, opacity: 1 },
    exit: (direction) => ({ zIndex: 0, x: direction < 0 ? 60 : -60, opacity: 0 })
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

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white flex flex-col lg:flex-row overflow-x-hidden relative">
      <Toaster position="top-right" theme="dark" />

      {/* Background Overlays - Exact Copy of Login */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.025]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noise%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noise)%22/%3E%3C/svg%3E")' }}
      />
      <div
        className="fixed inset-0 z-0 pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.08) 1px, transparent 1px)', backgroundSize: '32px 32px' }}
      />

      {/* LEFT SIDE: Exact Copy of Login Left View */}
      {!isSuccess && (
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
            <div className="flex flex-row flex-wrap justify-center gap-3 max-w-lg mx-auto">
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

          <div className="absolute bottom-6 left-6 z-20 flex items-center gap-2 text-white/40 text-xs border border-white/10 rounded-full px-3 py-1.5 backdrop-blur-sm transition-colors hover:bg-white/5">
            <GraduationCap size={16} /> Manipal University
          </div>
        </motion.div>
      )}

      {/* RIGHT SIDE Form */}
      <div className={`${isSuccess ? 'w-full' : 'flex-1 w-full lg:w-[55%]'} flex flex-col items-center justify-center p-6 lg:p-12 relative z-20 min-h-screen overflow-y-auto`}>

        <AnimatePresence mode="wait">
          {isSuccess ? (
            <motion.div
              key="successCard"
              initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 100, damping: 20 }}
              className="flex flex-col items-center justify-center text-center max-w-2xl w-full"
            >
              <div className="relative w-48 h-48 mb-8 mt-12">
                <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }} transition={{ repeat: Infinity, duration: 4 }} className="absolute inset-0 bg-cyan-500/20 blur-[60px] rounded-full" />
                <div className="w-full h-full bg-white/5 border border-white/10 backdrop-blur-2xl rounded-full flex flex-col items-center justify-center shadow-[0_0_50px_rgba(6,182,212,0.3)] relative z-10 overflow-hidden">
                  <svg className="w-24 h-24 text-cyan-400 drop-shadow-[0_0_15px_rgba(6,182,212,0.8)]" viewBox="0 0 50 50">
                    <motion.path fill="none" strokeWidth="4" stroke="currentColor" strokeDasharray="0 1" variants={drawVariants} initial="hidden" animate="visible"
                      d="M14.1 27.2l7.1 7.2 16.7-16.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              </div>

              <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="text-4xl md:text-6xl font-black text-white mb-6 tracking-wide drop-shadow-md">
                Account created successfully!
              </motion.h2>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="text-white/70 font-medium mb-12 text-xl max-w-lg leading-relaxed flex items-center justify-center gap-3">
                Check your email to verify your account.
                <motion.div animate={{ scale: [1, 1.3, 1], opacity: [0.5, 1, 0.5] }} transition={{ repeat: Infinity, duration: 2 }} className="ml-2">
                  <Mail size={24} className="text-cyan-400" />
                </motion.div>
              </motion.p>
              <motion.button initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9 }} onClick={() => navigate('/login')} className="w-full max-w-md relative overflow-hidden group h-[60px] rounded-2xl text-white font-bold text-lg uppercase tracking-wider hover:opacity-90 transition-all shadow-[0_0_40px_rgba(6,182,212,0.4)] hover:shadow-[0_4px_50px_rgba(6,182,212,0.6)]">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 to-cyan-500" />
                <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-300 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)] -skew-x-[30deg] animate-[shimmer_2s_infinite]" />
                <span className="relative z-10 flex items-center justify-center gap-3">
                  Go to Login &rarr;
                </span>
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="registerCard"
              initial="hidden" animate="visible" variants={slideRight}
              className="w-full max-w-[440px] relative my-auto py-12"
            >
              <button onClick={() => navigate('/login')} className="absolute top-2 left-0 flex items-center text-white/40 hover:text-white/70 transition-colors text-sm font-medium group">
                <ArrowLeft size={16} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Back to Login
              </button>

              {/* Login exact Card wrapper styling */}
              <div className="relative p-[1px] rounded-3xl overflow-hidden group">
                <div className="absolute inset-0 bg-[length:200%_auto] animate-[gradient_8s_linear_infinite]" style={{ backgroundImage: "linear-gradient(45deg, #7C3AED, #06B6D4, #EC4899, #7C3AED)" }} />

                <div className="relative z-10 w-full rounded-3xl bg-gray-950/95 backdrop-blur-2xl p-10" style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,0.05)" }}>

                  {/* Progress Header */}
                  <div className="mb-6">
                    <div className="flex justify-between items-center mb-6">
                      <h2 className="text-3xl font-bold text-white tracking-wide">
                        {step === 1 && "Create Account"}
                        {step === 2 && "Academic Info"}
                        {step === 3 && "Your Interests"}
                      </h2>
                      <span className="text-xs font-bold text-violet-400 tracking-widest uppercase bg-violet-500/10 px-3 py-1 rounded-full border border-violet-500/20 shadow-[0_0_10px_rgba(124,58,237,0.2)]">Step {step} of 3</span>
                    </div>

                    <div className="flex justify-between mb-4 px-2">
                      {[1, 2, 3].map((s, idx) => {
                        const isCompleted = completedSteps.includes(s) || step > s;
                        const isActive = step === s;
                        return (
                          <div key={s} className="flex flex-col items-center gap-2">
                            <motion.div animate={{ scale: isActive ? 1.1 : 1 }} className={`w-6 h-6 rounded-full flex items-center justify-center border-2 transition-colors duration-300 ${isCompleted ? 'border-violet-500 bg-violet-500 shadow-[0_0_10px_rgba(124,58,237,0.5)]' : isActive ? 'border-violet-500 bg-gray-900 shadow-[0_0_10px_rgba(124,58,237,0.4)]' : 'border-white/10 bg-gray-900'}`}>
                              {isCompleted ? <CheckCircle2 size={14} className="text-white" /> : <div className={`w-2 h-2 rounded-full transition-colors ${isActive ? 'bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]' : 'bg-white/10'}`} />}
                            </motion.div>
                            <span className={`text-[10px] uppercase font-bold tracking-wider ${isActive || isCompleted ? 'text-white/90 drop-shadow-md' : 'text-white/40'}`}>
                              {STEP_LABELS[idx]}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex h-[3px] bg-white/10 rounded-full overflow-hidden shadow-inner">
                      <motion.div
                        className="h-full bg-gradient-to-r from-violet-600 to-cyan-500"
                        initial={{ width: "33.33%" }} animate={{ width: `${(step / 3) * 100}%` }} transition={{ duration: 0.5, ease: "circOut" }}
                      />
                    </div>
                  </div>

                  <form onSubmit={handleSubmit(onSubmit)} className="w-full relative px-1">
                    <div className="relative w-full min-h-[280px] overflow-hidden px-1">
                      <AnimatePresence custom={direction} mode="wait">

                        {/* STEP 1: Basic Info */}
                        {step === 1 && (
                          <motion.div key="step1" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: "easeInOut" }} className="absolute w-full space-y-8">
                            <motion.div variants={shakeAnimation} animate={errors.name ? "shake" : ""}>
                              <div className="relative group/input">
                                <User className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${errors.name ? 'text-red-500' : 'text-white/30 group-focus-within/input:text-violet-500'}`} />
                                <Input
                                  id="name" placeholder="Full Name"
                                  className={`w-full bg-white/5 border border-white/10 rounded-xl h-[52px]  pl-12 pr-4 text-white placeholder:text-white/25 transition-all duration-200 focus-visible:ring-0 focus-visible:border-violet-500 focus-visible:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 ${errors.name ? 'border-red-500 focus-visible:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : ''}`}
                                  {...register("name", { required: "Full name is required", minLength: { value: 3, message: "Minimum 3 chars" } })}
                                />
                              </div>
                              <AnimatePresence>
                                {errors.name && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1 pb-1">{errors.name.message}</motion.p>}
                              </AnimatePresence>
                            </motion.div>

                            <motion.div variants={shakeAnimation} animate={errors.email ? "shake" : ""}>
                              <div className="relative group/input">
                                <Mail className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${errors.email ? 'text-red-500' : 'text-white/30 group-focus-within/input:text-violet-500'}`} />
                                <Input
                                  id="email" type="email" placeholder="learner@manipal.edu"
                                  className={`w-full bg-white/5 border border-white/10 rounded-xl h-[52px]  pl-12 pr-4 text-white placeholder:text-white/25 transition-all duration-200 focus-visible:ring-0 focus-visible:border-violet-500 focus-visible:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 ${errors.email ? 'border-red-500 focus-visible:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : ''}`}
                                  {...register("email", { required: "Email is required", pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Invalid email format" } })}
                                />
                              </div>
                              <AnimatePresence>
                                {errors.email && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1 pb-1">{errors.email.message}</motion.p>}
                              </AnimatePresence>
                            </motion.div>

                            <motion.div variants={shakeAnimation} animate={errors.password ? "shake" : ""}>
                              <div className="relative group/input">
                                <Lock className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 ${errors.password ? 'text-red-500' : 'text-white/30 group-focus-within/input:text-violet-500'}`} />
                                <Input
                                  id="password" type={showPassword ? "text" : "password"} placeholder="••••••••"
                                  className={`w-full bg-white/5 border border-white/10 rounded-xl h-[52px]  pl-12 pr-12 text-white placeholder:text-white/25 transition-all duration-200 focus-visible:ring-0 focus-visible:border-violet-500 focus-visible:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 ${errors.password ? 'border-red-500 focus-visible:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : ''}`}
                                  {...register("password", { required: "Password is required", minLength: { value: 8, message: "Min 8 characters" }, pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).*$/, message: "Needs 1 uppercase, 1 lowercase, 1 number" } })}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors">
                                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                              </div>
                              {getPasswordStrengthDisplay()}
                              <AnimatePresence>
                                {errors.password && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1 leading-tight">{errors.password.message}</motion.p>}
                              </AnimatePresence>
                            </motion.div>
                          </motion.div>
                        )}

                        {/* STEP 2: Academic Info */}
                        {step === 2 && (
                          <motion.div key="step2" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: "easeInOut" }} className="absolute w-full space-y-8">
                            <motion.div variants={shakeAnimation} animate={errors.yearOfStudy ? "shake" : ""}>
                              <div className="relative group/select">
                                <Calendar className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 z-10 ${errors.yearOfStudy ? 'text-red-500' : 'text-white/30 group-focus-within/select:text-violet-500'}`} />
                                <select
                                  id="yearOfStudy"
                                  className={`w-full bg-white/5 border border-white/10 text-white placeholder:text-white/25 h-[52px] rounded-xl pl-12 pr-4 transition-all duration-200 focus:outline-none focus:ring-0 focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 appearance-none relative z-0 ${errors.yearOfStudy ? 'border-red-500 focus:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : ''}`}
                                  {...register("yearOfStudy", { required: "Year of study is required" })}
                                >
                                  <option value="" disabled className="text-gray-500 bg-gray-900">Select Year of Study</option>
                                  {YEARS.map(y => <option key={y} value={y} className="bg-gray-900 text-white">Year {y}</option>)}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none transition-colors group-focus-within/select:text-violet-500 z-10">
                                  <svg className="h-5 w-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                              </div>
                              <AnimatePresence>
                                {errors.yearOfStudy && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.yearOfStudy.message}</motion.p>}
                              </AnimatePresence>
                            </motion.div>

                            <motion.div variants={shakeAnimation} animate={errors.department ? "shake" : ""}>
                              <div className="relative group/select">
                                <Building className={`absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 z-10 ${errors.department ? 'text-red-500' : 'text-white/30 group-focus-within/select:text-violet-500'}`} />
                                <select
                                  id="department"
                                  className={`w-full bg-white/5 border border-white/10 text-white placeholder:text-white/25 h-[52px] rounded-xl pl-12 pr-4 transition-all duration-200 focus:outline-none focus:ring-0 focus:border-violet-500 focus:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10 appearance-none relative z-0 ${errors.department ? 'border-red-500 focus:border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.3)]' : ''}`}
                                  {...register("department", { required: "Department is required" })}
                                >
                                  <option value="" disabled className="text-gray-500 bg-gray-900">Select Department</option>
                                  {DEPARTMENTS.map(d => <option key={d} value={d} className="bg-gray-900 text-white">{d}</option>)}
                                </select>
                                <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none transition-colors group-focus-within/select:text-violet-500 z-10">
                                  <svg className="h-5 w-5 text-white/40" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                </div>
                              </div>
                              <AnimatePresence>
                                {errors.department && <motion.p initial={{ opacity: 0, y: -5, height: 0 }} animate={{ opacity: 1, y: 0, height: 'auto' }} className="text-red-500 text-xs font-bold mt-2 ml-1">{errors.department.message}</motion.p>}
                              </AnimatePresence>
                            </motion.div>

                            <div>
                              <div className="relative group/input">
                                <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 transition-colors duration-200 text-white/30 group-focus-within/input:text-violet-500" />
                                <Input
                                  id="enrollmentNumber" placeholder="Enrollment Number (Optional)"
                                  className="w-full bg-white/5 border border-white/10 rounded-xl h-[52px] pl-12 pr-4 text-white placeholder:text-white/25 transition-all duration-200 focus-visible:ring-0 focus-visible:border-violet-500 focus-visible:shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:bg-white/10"
                                  {...register("enrollmentNumber")}
                                />
                              </div>
                            </div>
                          </motion.div>
                        )}

                        {/* STEP 3: Interests */}
                        {step === 3 && (
                          <motion.div key="step3" custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3, ease: "easeInOut" }} className="absolute w-full flex flex-col items-center px-1">

                            <div className="w-full flex justify-between items-center mb-4 px-2">
                              <span className={`text-xs font-bold uppercase tracking-widest transition-colors duration-300 ${selectedInterests.length < 3 ? 'text-white/40' : 'text-green-400 drop-shadow-[0_0_8px_rgba(34,197,94,0.6)]'}`}>
                                Select at least 3
                              </span>
                              <span className={`px-4 py-1.5 rounded-full border text-xs font-bold tracking-wide transition-colors ${selectedInterests.length >= 3 ? 'bg-green-500/15 text-green-400 border-green-500/30' : 'bg-white/5 border-white/10 text-white/60'}`}>
                                {selectedInterests.length} Selected
                              </span>
                            </div>

                            <p className="text-white/50 text-sm mb-2 leading-relaxed text-center font-medium">
                              Select interests to get personalized recommendations and updates.
                            </p>

                            <motion.div layout className="flex flex-wrap justify-center gap-2 max-h-[170px] overflow-y-auto pr-2 custom-scrollbar p-1">
                              <AnimatePresence>
                                {INTERESTS.map(({ id, label, icon }, i) => {
                                  const isSelected = selectedInterests.includes(id);
                                  return (
                                    <motion.button
                                      initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 100, delay: Math.min(i * 0.02, 0.4) }}
                                      whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                                      type="button" key={id} onClick={() => toggleInterest(id)}
                                      className={`px-4 py-2.5 rounded-full text-sm font-semibold tracking-wide transition-all duration-300 border flex items-center gap-2 ${isSelected
                                        ? 'bg-gradient-to-r from-violet-600 to-cyan-500 border-transparent text-white shadow-[0_0_20px_rgba(124,58,237,0.6)] scale-105'
                                        : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:border-white/20 hover:text-white'
                                        }`}
                                    >
                                      <span>{icon}</span> <span>{label}</span>
                                    </motion.button>
                                  );
                                })}
                              </AnimatePresence>
                            </motion.div>

                            <AnimatePresence>
                              {authError && (
                                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }} className="w-full p-4 mt-6 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start text-red-500 text-sm shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                                  <AlertTriangle size={18} className="mr-3 flex-shrink-0" />
                                  <span>{authError}</span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Fixed Stack Navigation layer */}
                    <div className="mt-4 pt-2">
                      <div className="flex flex-col gap-2">
                        {step < 3 ? (
                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            type="button" onClick={nextStep}
                            className="w-full h-[52px] rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-500 text-white font-bold tracking-wide relative overflow-hidden group transition-all"
                          >
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-300 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)] -skew-x-[30deg] animate-[shimmer_2s_infinite]" />
                            <span className="relative z-10 flex items-center justify-center">
                              Continue <ArrowRight size={18} className="ml-2 group-hover:translate-x-1 transition-transform" />
                            </span>
                          </motion.button>
                        ) : (
                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            type="submit" disabled={isSubmitting || selectedInterests.length < 3}
                            className="w-full h-[52px] rounded-xl bg-gradient-to-r from-violet-600 via-purple-600 to-cyan-500 text-white font-bold tracking-wide relative overflow-hidden group transition-all disabled:opacity-50 disabled:grayscale shadow-[0_0_20px_rgba(124,58,237,0.4)]"
                          >
                            <div className="absolute inset-0 opacity-0 group-hover:opacity-30 transition-opacity duration-300 bg-[linear-gradient(90deg,transparent,rgba(255,255,255,0.8),transparent)] -skew-x-[30deg] animate-[shimmer_2s_infinite]" />
                            <div className="relative z-10 flex items-center justify-center">
                              {isSubmitting ? (
                                <>
                                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                                  Creating Account...
                                </>
                              ) : "Complete Setup"}
                            </div>
                          </motion.button>
                        )}

                        {step > 1 && (
                          <motion.button
                            whileTap={{ scale: 0.98 }}
                            type="button" onClick={prevStep}
                            className="w-full h-[52px] rounded-xl border border-white/10 bg-white/5 text-white/70 font-bold tracking-wide transition-all hover:bg-white/10 hover:border-white/20 hover:text-white flex items-center justify-center group"
                          >
                            <ArrowLeft size={18} className="mr-2 group-hover:-translate-x-1 transition-transform" /> Back
                          </motion.button>
                        )}
                      </div>

                      {step === 1 && (
                        <div className="mt-4 flex justify-center items-center text-sm font-medium gap-1.5">
                          <p className="text-white/50">Already have an account?</p>
                          <button onClick={() => navigate('/login')} className="ml-1 bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400 font-bold hover:opacity-80 transition-opacity cursor-pointer">
                            Sign in
                          </button>
                        </div>
                      )}
                    </div>
                  </form>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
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
