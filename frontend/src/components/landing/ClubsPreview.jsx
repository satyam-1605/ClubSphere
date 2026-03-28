import React from 'react';
import { motion } from 'framer-motion';
import { Users } from 'lucide-react';

const categories = [
  "Technical", "Cultural", "Sports", "Literary", "Entrepreneurship", "Social",
  "Robotics", "Gaming", "Photography", "Debate", "Art", "Music"
];

const dummyClubs = [
  {
    id: 1,
    name: "Robotics & AI Club",
    category: "Technical",
    followers: 1240,
    desc: "Building the future of automation and artificial intelligence."
  },
  {
    id: 2,
    name: "Crescendo Music",
    category: "Cultural",
    followers: 850,
    desc: "The official music and performing arts club of Manipal."
  },
  {
    id: 3,
    name: "Manipal Debsoc",
    category: "Literary",
    followers: 620,
    desc: "Fostering critical thinking and public speaking across campus."
  }
];

export const ClubsPreview = () => {
  return (
    <section className="py-24 relative z-10 w-full overflow-hidden flex flex-col items-center">
      <div className="text-center mb-16">
        <h2 className="text-4xl md:text-5xl font-clash font-extrabold text-white relative inline-block">
          Active Clubs at Manipal
          <div className="absolute -bottom-3 left-1/4 right-1/4 h-1 bg-gradient-to-r from-cyan-400 to-violet-500 rounded-full" />
        </h2>
      </div>

      {/* Marquee */}
      <div className="w-full flex overflow-hidden mb-24 relative">
        <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[#0A0A0F] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0A0A0F] to-transparent z-10 pointer-events-none" />
        
        <motion.div 
          className="flex space-x-6 min-w-max pl-6"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, ease: "linear", duration: 30 }}
        >
          {/* Double array for seamless loop */}
          {[...categories, ...categories, ...categories].map((category, idx) => (
            <div 
              key={idx}
              className="px-6 py-3 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-gray-300 font-medium whitespace-nowrap shadow-sm"
            >
              {category}
            </div>
          ))}
        </motion.div>
      </div>

      {/* Club Cards */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-3 gap-8 w-full">
        {dummyClubs.map((club) => (
          <div 
            key={club.id}
            className="group relative p-8 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-xl transition-all duration-500 hover:-translate-y-3 hover:shadow-[0_15px_40px_rgba(124,58,237,0.15)] flex flex-col h-full"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-500/20 to-cyan-500/20 flex items-center justify-center border border-white/10 group-hover:border-violet-400/50 transition-colors duration-500">
                <span className="text-2xl font-bold text-white group-hover:scale-110 transition-transform duration-500">{club.name.charAt(0)}</span>
              </div>
              <span className="px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                {club.category}
              </span>
            </div>
            
            <h3 className="text-2xl font-bold text-white mb-3 font-clash">{club.name}</h3>
            <p className="text-gray-400 text-base mb-8 line-clamp-2 flex-grow">{club.desc}</p>
            
            <div className="flex items-center justify-between pt-6 border-t border-white/10 mt-auto">
              <div className="flex items-center text-gray-400 text-sm font-medium">
                <Users size={18} className="mr-2 text-violet-400" />
                {club.followers} followers
              </div>
              <a href={`/clubs/${club.id}`} className="text-sm font-bold text-white hover:text-cyan-400 transition-colors uppercase tracking-wide">
                View &rarr;
              </a>
            </div>
          </div>
        ))}
      </div>

      <a href="/clubs" className="mt-20 px-10 py-4 rounded-full font-bold text-white border border-white/20 hover:border-violet-400 hover:shadow-[0_0_25px_rgba(124,58,237,0.4)] transition-all duration-300 bg-white/5 backdrop-blur text-lg">
        View All Clubs &rarr;
      </a>
    </section>
  );
};
