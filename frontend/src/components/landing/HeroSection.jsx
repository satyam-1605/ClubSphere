import React, { useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Canvas, useFrame } from '@react-three/fiber';
import { Link } from 'react-router-dom';
import { ArrowDown, ArrowRight, Sparkles } from 'lucide-react';
import * as THREE from 'three';

// ─── Animated particles field ───────────────────────────────────
const ParticleField = ({ count = 300 }) => {
  const mesh = useRef();
  const { positions, speeds } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const spd = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20;
      spd[i] = 0.2 + Math.random() * 0.8;
    }
    return { positions: pos, speeds: spd };
  }, [count]);

  useFrame((state) => {
    if (!mesh.current) return;
    const t = state.clock.elapsedTime;
    const posArray = mesh.current.geometry.attributes.position.array;
    for (let i = 0; i < count; i++) {
      posArray[i * 3 + 1] += Math.sin(t * speeds[i] + i) * 0.002;
    }
    mesh.current.geometry.attributes.position.needsUpdate = true;
    mesh.current.rotation.y = t * 0.02;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.04} color="#7C3AED" transparent opacity={0.6} sizeAttenuation />
    </points>
  );
};

// ─── Rotating wireframe torus ───────────────────────────────────
const FloatingTorus = ({ position, color, speed = 1, scale = 1 }) => {
  const ref = useRef();
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    ref.current.rotation.x = t * 0.3 * speed;
    ref.current.rotation.z = t * 0.2 * speed;
    ref.current.position.y = position[1] + Math.sin(t * speed * 0.5) * 0.5;
  });
  return (
    <mesh ref={ref} position={position} scale={scale}>
      <torusGeometry args={[1, 0.3, 16, 64]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.4} wireframe transparent opacity={0.5} />
    </mesh>
  );
};

// ─── Animated counter ────────────────────────────────────────────
const AnimatedNumber = ({ value, suffix = '' }) => {
  const num = parseInt(value) || 0;
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.5 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 100 }}
      className="text-4xl sm:text-5xl md:text-6xl font-extrabold font-clash bg-clip-text text-transparent bg-gradient-to-b from-white to-gray-400"
    >
      {value}
    </motion.span>
  );
};

// ─── Main Hero ──────────────────────────────────────────────────
export const HeroSection = () => {
  const stagger = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } },
  };
  const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94] } },
  };

  return (
    <section className="relative min-h-screen w-full flex flex-col items-center justify-center overflow-hidden">
      {/* 3D Background */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <Canvas camera={{ position: [0, 0, 12], fov: 55 }} dpr={[1, 1.5]} gl={{ antialias: false, powerPreference: 'high-performance' }}>
          <ambientLight intensity={0.3} />
          <directionalLight position={[5, 5, 5]} intensity={0.6} />
          <ParticleField count={250} />
          <FloatingTorus position={[-5, 2, -3]} color="#7C3AED" speed={0.8} scale={1.5} />
          <FloatingTorus position={[5, -1, -4]} color="#06B6D4" speed={1.2} scale={1.2} />
          <FloatingTorus position={[0, -3, -6]} color="#EC4899" speed={0.6} scale={1.8} />
        </Canvas>
      </div>

      {/* Gradient overlays */}
      <div className="absolute inset-0 z-[1] pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0A0A0F_75%)]" />
        <div className="absolute top-0 inset-x-0 h-40 bg-gradient-to-b from-[#0A0A0F] to-transparent" />
        <div className="absolute bottom-0 inset-x-0 h-60 bg-gradient-to-t from-[#0A0A0F] to-transparent" />
      </div>

      {/* Content */}
      <motion.div
        className="relative z-10 w-full max-w-5xl mx-auto px-5 sm:px-6 text-center flex flex-col items-center justify-center min-h-screen py-20"
        variants={stagger}
        initial="hidden"
        animate="visible"
      >
        {/* Badge */}
        <motion.div variants={fadeUp} className="mb-6 sm:mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs sm:text-sm font-medium backdrop-blur-sm">
            <Sparkles size={14} className="animate-pulse" />
            Manipal University Jaipur
          </span>
        </motion.div>

        {/* Heading */}
        <motion.h1
          variants={fadeUp}
          className="font-clash text-[2.5rem] sm:text-6xl md:text-7xl lg:text-8xl font-extrabold text-white leading-[1.05] tracking-tight mb-6"
        >
          Your Campus.
          <br />
          <span className="relative">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400">
              One Sphere.
            </span>
            {/* Animated underline */}
            <motion.span
              className="absolute -bottom-2 left-0 h-1 bg-gradient-to-r from-violet-500 via-cyan-500 to-pink-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: '100%' }}
              transition={{ delay: 1.2, duration: 0.8, ease: 'easeOut' }}
            />
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={fadeUp}
          className="text-gray-400 text-base sm:text-lg md:text-xl max-w-2xl mx-auto leading-relaxed mb-10"
        >
          Discover clubs, attend events, and be part of something bigger.
          <span className="hidden sm:inline"> The all-in-one platform for your campus life.</span>
        </motion.p>

        {/* CTAs */}
        <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center gap-4 mb-16 sm:mb-20">
          <Link
            to="/clubs"
            className="group relative px-8 py-4 rounded-full text-white font-semibold text-base sm:text-lg overflow-hidden bg-gradient-to-r from-violet-600 to-cyan-500 shadow-[0_0_30px_rgba(124,58,237,0.3)] hover:shadow-[0_0_40px_rgba(124,58,237,0.5)] transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            <span className="relative z-10 flex items-center gap-2">
              Explore Clubs
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </span>
          </Link>
          <Link
            to="/events"
            className="px-8 py-4 rounded-full font-semibold text-white text-base sm:text-lg border border-white/15 hover:border-white/30 bg-white/[0.03] hover:bg-white/[0.06] backdrop-blur-sm transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          >
            Browse Events
          </Link>
        </motion.div>

        {/* Stats */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-3 gap-6 sm:gap-16 w-full max-w-lg sm:max-w-2xl"
        >
          {[
            { value: '20+', label: 'Active Clubs' },
            { value: '100+', label: 'Campus Events' },
            { value: '5000+', label: 'Students' },
          ].map((stat, i) => (
            <div key={i} className="flex flex-col items-center">
              <AnimatedNumber value={stat.value} />
              <span className="text-[10px] sm:text-xs text-gray-500 uppercase tracking-[0.15em] mt-2">{stat.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-10"
        animate={{ y: [0, 8, 0] }}
        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
      >
        <div className="flex flex-col items-center gap-2">
          <span className="text-[10px] text-gray-600 uppercase tracking-widest">Scroll</span>
          <ArrowDown size={16} className="text-gray-600" />
        </div>
      </motion.div>
    </section>
  );
};
