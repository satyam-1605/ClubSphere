import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Users, CalendarDays, Building2, Sparkles, Shield, Globe, Heart,
  Zap, Target, Award, Github, Linkedin, Mail, ChevronRight
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] },
});

export default function About() {
  useEffect(() => {
    document.body.style.backgroundColor = '#0A0A0F';
    document.body.style.color = '#ffffff';
    return () => { document.body.style.backgroundColor = ''; document.body.style.color = ''; };
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white selection:bg-violet-500/30">
      {/* Grain */}
      <div
        className="fixed inset-0 z-50 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}
      />

      {/* Ambient glows */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-violet-600/8 rounded-full blur-[128px]" />
        <div className="absolute top-1/3 -right-32 w-80 h-80 bg-cyan-500/6 rounded-full blur-[128px]" />
        <div className="absolute bottom-20 left-1/3 w-72 h-72 bg-pink-500/5 rounded-full blur-[128px]" />
      </div>

      <Navbar />

      <main className="relative z-10 max-w-6xl mx-auto px-5 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-20">

        {/* Hero */}
        <motion.div {...fadeUp()} className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm font-medium mb-6">
            <Sparkles size={14} />
            About ClubSphere
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-clash mb-6 leading-tight">
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white via-white to-gray-400">
              Your Campus.{' '}
            </span>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 via-cyan-400 to-pink-400">
              One Sphere.
            </span>
          </h1>
          <p className="text-base sm:text-lg text-gray-400 max-w-2xl mx-auto leading-relaxed">
            ClubSphere is the all-in-one platform for Manipal University Jaipur that connects students with clubs, events, and opportunities — powered by AI and built for the modern campus experience.
          </p>
        </motion.div>

        {/* Stats */}
        <motion.div {...fadeUp(0.1)} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-20">
          {[
            { value: '20+', label: 'Active Clubs', icon: Building2, color: 'text-violet-400', bg: 'bg-violet-500/10' },
            { value: '100+', label: 'Events Hosted', icon: CalendarDays, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
            { value: '5000+', label: 'Students', icon: Users, color: 'text-pink-400', bg: 'bg-pink-500/10' },
            { value: 'AI', label: 'Powered', icon: Sparkles, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-center"
            >
              <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center mx-auto mb-3`}>
                <stat.icon size={22} className={stat.color} />
              </div>
              <p className="text-2xl sm:text-3xl font-bold text-white font-clash">{stat.value}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* What is ClubSphere */}
        <motion.div {...fadeUp(0.15)} className="mb-20">
          <SectionHeading icon={<Globe size={20} />} title="What is ClubSphere?" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-4">
              <p className="text-sm text-gray-300 leading-relaxed">
                ClubSphere is a comprehensive campus event management platform designed specifically for Manipal University Jaipur. It bridges the gap between student clubs and the wider campus community.
              </p>
              <p className="text-sm text-gray-400 leading-relaxed">
                From discovering clubs and registering for events to managing memberships and tracking analytics — ClubSphere handles it all in one beautiful, intuitive platform.
              </p>
            </div>
            <div className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-3">
              {[
                'Discover and join 20+ active campus clubs',
                'Browse and register for events with one click',
                'AI-powered event recommendations tailored to your interests',
                'Real-time notifications for events and club updates',
                'Club admins can create events, manage members, and track analytics',
                'College admins oversee the entire platform',
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <ChevronRight size={14} className="text-violet-400 mt-0.5 shrink-0" />
                  <p className="text-sm text-gray-300">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Features */}
        <motion.div {...fadeUp(0.2)} className="mb-20">
          <SectionHeading icon={<Zap size={20} />} title="Key Features" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { icon: Building2, title: 'Club Discovery', desc: 'Explore clubs by category — technical, cultural, sports, literary, and more. Follow clubs to stay updated.', color: 'text-violet-400', bg: 'bg-violet-500/10' },
              { icon: CalendarDays, title: 'Event Management', desc: 'Browse upcoming events, register instantly, and get email confirmations with event reminders.', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
              { icon: Sparkles, title: 'AI-Powered', desc: 'Personalized event recommendations, AI-generated event descriptions, and an FAQ chatbot assistant.', color: 'text-pink-400', bg: 'bg-pink-500/10' },
              { icon: Users, title: 'Team Registration', desc: 'Unstop-style registration forms — individual or team-based with custom fields per event.', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { icon: Shield, title: 'Role-Based Access', desc: 'Students, club admins, and college admins each get tailored dashboards and permissions.', color: 'text-amber-400', bg: 'bg-amber-500/10' },
              { icon: Target, title: 'Analytics Dashboard', desc: 'Club and event analytics for admins — track registrations, attendance, and engagement metrics.', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
            ].map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.05] transition-all group"
              >
                <div className={`w-10 h-10 rounded-xl ${feat.bg} flex items-center justify-center mb-4`}>
                  <feat.icon size={18} className={feat.color} />
                </div>
                <h3 className="text-sm font-semibold text-white mb-2">{feat.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Tech Stack */}
        <motion.div {...fadeUp(0.25)} className="mb-20">
          <SectionHeading icon={<Award size={20} />} title="Built With" />
          <div className="flex flex-wrap gap-3 justify-center">
            {[
              'React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Three.js',
              'Node.js', 'Express', 'MongoDB', 'Mongoose', 'Redis',
              'Cloudinary', 'Nodemailer', 'Gemini AI', 'Passport.js', 'JWT',
            ].map((tech) => (
              <span
                key={tech}
                className="px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-sm text-gray-300 hover:bg-violet-500/10 hover:border-violet-500/20 hover:text-violet-400 transition-all cursor-default"
              >
                {tech}
              </span>
            ))}
          </div>
        </motion.div>

        {/* Team */}
        <motion.div {...fadeUp(0.3)} className="mb-20">
          <SectionHeading icon={<Heart size={20} />} title="Meet the Team" />
          <div className="max-w-sm mx-auto">
            {[
              {
                name: 'Satyam Chaturvedi',
                role: 'Full Stack Developer',
                bio: 'Designed and built the entire ClubSphere platform from scratch — backend APIs, frontend UI, AI integration, database architecture, and deployment.',
                email: 'ssatyamsharma5678@gmail.com',
                github: 'https://github.com/satyam',
                linkedin: 'https://linkedin.com/in/satyam',
              },
            ].map((member, i) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                className="p-6 rounded-2xl bg-white/[0.03] border border-white/[0.06] text-center"
              >
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center mx-auto mb-4 text-white font-bold text-xl">
                  {member.name.charAt(0)}
                </div>
                <h3 className="text-base font-semibold text-white">{member.name}</h3>
                <p className="text-xs text-violet-400 mb-3">{member.role}</p>
                <p className="text-xs text-gray-400 leading-relaxed mb-4">{member.bio}</p>
                <div className="flex items-center justify-center gap-3">
                  {member.email && (
                    <a href={`mailto:${member.email}`} className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all">
                      <Mail size={14} />
                    </a>
                  )}
                  {member.github && (
                    <a href={member.github} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all">
                      <Github size={14} />
                    </a>
                  )}
                  {member.linkedin && (
                    <a href={member.linkedin} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white hover:bg-white/[0.08] transition-all">
                      <Linkedin size={14} />
                    </a>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div {...fadeUp(0.35)} className="text-center">
          <div className="p-8 sm:p-12 rounded-2xl bg-gradient-to-br from-violet-500/10 via-transparent to-cyan-500/10 border border-white/[0.06]">
            <h2 className="text-2xl sm:text-3xl font-bold font-clash text-white mb-4">Ready to explore?</h2>
            <p className="text-sm text-gray-400 mb-8 max-w-md mx-auto">
              Join thousands of students already using ClubSphere to discover clubs, attend events, and make the most of their campus life.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/clubs"
                className="px-8 py-3 rounded-full bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-semibold hover:opacity-90 transition-opacity shadow-lg shadow-violet-500/20"
              >
                Explore Clubs
              </Link>
              <Link
                to="/events"
                className="px-8 py-3 rounded-full bg-white/[0.05] border border-white/[0.08] text-white text-sm font-medium hover:bg-white/[0.08] transition-all"
              >
                Browse Events
              </Link>
            </div>
          </div>
        </motion.div>

      </main>
    </div>
  );
}

const SectionHeading = ({ icon, title }) => (
  <div className="flex items-center gap-3 mb-6">
    <div className="w-10 h-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
      {icon}
    </div>
    <h2 className="text-xl sm:text-2xl font-bold font-clash text-white">{title}</h2>
  </div>
);
