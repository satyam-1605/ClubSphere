import React from 'react';
import { motion } from 'framer-motion';
import { Target, Calendar, UserPlus, Sparkles, Shield, BarChart3 } from 'lucide-react';

const features = [
  {
    icon: Target,
    title: 'Discover Clubs',
    desc: 'Browse 20+ clubs across technical, cultural, sports, and literary categories. Follow your favorites and stay updated.',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/20',
    glow: 'group-hover:shadow-violet-500/10',
  },
  {
    icon: Calendar,
    title: 'Never Miss Events',
    desc: 'Get real-time notifications, email reminders 24h and 1h before events. Register with one click.',
    color: 'text-cyan-400',
    bg: 'bg-cyan-500/10',
    border: 'border-cyan-500/20',
    glow: 'group-hover:shadow-cyan-500/10',
  },
  {
    icon: UserPlus,
    title: 'Smart Registration',
    desc: 'Individual or team registration with custom forms. Unstop-style form builder for every event type.',
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/20',
    glow: 'group-hover:shadow-pink-500/10',
  },
  {
    icon: Sparkles,
    title: 'AI-Powered',
    desc: 'Personalized event recommendations, AI-generated descriptions, and an intelligent FAQ chatbot.',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/20',
    glow: 'group-hover:shadow-amber-500/10',
  },
  {
    icon: Shield,
    title: 'Role-Based Access',
    desc: 'Students, club admins, and college admins each get tailored dashboards and permissions.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/20',
    glow: 'group-hover:shadow-emerald-500/10',
  },
  {
    icon: BarChart3,
    title: 'Analytics Dashboard',
    desc: 'Track registrations, attendance rates, and engagement metrics in real-time for every event.',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/20',
    glow: 'group-hover:shadow-indigo-500/10',
  },
];

export const FeaturesSection = () => {
  return (
    <section className="relative py-24 sm:py-32 px-5 sm:px-6 max-w-7xl mx-auto z-10">
      {/* Heading */}
      <div className="text-center mb-16 sm:mb-20">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.06] text-gray-400 text-xs sm:text-sm font-medium mb-6"
        >
          Why ClubSphere?
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1 }}
          className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-clash font-extrabold text-white leading-tight"
        >
          Everything in{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400">
            One Sphere
          </span>
        </motion.h2>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {features.map((feature, i) => {
          const Icon = feature.icon;
          return (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
              className={`group relative p-6 sm:p-7 rounded-2xl bg-white/[0.02] border border-white/[0.06] hover:bg-white/[0.04] transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl ${feature.glow} cursor-default`}
            >
              {/* Icon */}
              <div className={`w-12 h-12 rounded-xl ${feature.bg} border ${feature.border} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={22} className={feature.color} />
              </div>

              {/* Text */}
              <h3 className="text-base sm:text-lg font-semibold text-white mb-2 font-clash">{feature.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{feature.desc}</p>

              {/* Corner glow on hover */}
              <div className={`absolute top-0 right-0 w-32 h-32 ${feature.bg} rounded-full blur-3xl opacity-0 group-hover:opacity-30 transition-opacity duration-700 pointer-events-none`} />
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
