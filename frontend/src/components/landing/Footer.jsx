import React from 'react';
import { Instagram, Linkedin, Github } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="relative z-10 w-full bg-[#0A0A0F] pt-24 pb-12 border-t border-white/10 mt-10">
      <div className="max-w-7xl mx-auto px-6 flex flex-col items-center">
        
        <div className="grid grid-cols-1 md:grid-cols-4 w-full gap-12 md:gap-8 mb-20 text-center md:text-left">
          <div className="col-span-1 md:col-span-2">
            <h2 className="text-4xl font-clash font-extrabold tracking-wide mb-6">
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-400 to-cyan-400">
                ClubSphere
              </span>
            </h2>
            <p className="text-gray-400 text-lg leading-relaxed max-w-md mx-auto md:mx-0 font-medium">
              The official clubs and events management platform entirely built for Manipal University students.
            </p>
          </div>

          <div className="col-span-1 flex flex-col items-center md:items-start">
            <h3 className="text-white font-bold text-lg mb-6 uppercase tracking-widest">Platform</h3>
            <div className="flex flex-col space-y-4">
              <a href="/clubs" className="text-gray-400 hover:text-cyan-400 font-medium transition-colors">Browse Clubs</a>
              <a href="/events" className="text-gray-400 hover:text-cyan-400 font-medium transition-colors">Upcoming Events</a>
              <a href="/login" className="text-gray-400 hover:text-violet-400 font-medium transition-colors">Student Login</a>
              <a href="/register" className="text-gray-400 hover:text-pink-400 font-medium transition-colors">Create Account</a>
            </div>
          </div>

          <div className="col-span-1 flex flex-col items-center md:items-end w-full">
            <h3 className="text-white font-bold text-lg mb-6 uppercase tracking-widest">Connect</h3>
            <div className="flex space-x-5">
              <a href="#" className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-pink-500 hover:border-pink-500/50 shadow-lg transition-all duration-300 hover:-translate-y-2">
                <Instagram size={24} />
              </a>
              <a href="#" className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-cyan-500 hover:border-cyan-500/50 shadow-lg transition-all duration-300 hover:-translate-y-2">
                <Linkedin size={24} />
              </a>
              <a href="#" className="w-14 h-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:bg-white/10 hover:text-violet-500 hover:border-violet-500/50 shadow-lg transition-all duration-300 hover:-translate-y-2">
                <Github size={24} />
              </a>
            </div>
          </div>
        </div>

        <div className="w-full border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between">
          <p className="text-gray-500 font-medium text-base">
            Built for Manipal University students.
          </p>
          <p className="text-gray-600 font-medium text-base mt-4 md:mt-0">
            &copy; {new Date().getFullYear()} ClubSphere. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
