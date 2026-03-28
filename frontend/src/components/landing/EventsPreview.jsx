import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Eye } from 'lucide-react';

const dummyEvents = [
  {
    id: 1,
    title: "Tech Tatva 2026 Core Comm Call",
    club: "MIT Tech Club",
    date: "Oct 15, 2026",
    locationType: "Physical",
    views: 1245,
    image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: 2,
    title: "AI & Machine Learning Workshop",
    club: "Robotics & AI Club",
    date: "Nov 02, 2026",
    locationType: "Hybrid",
    views: 980,
    image: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&q=80&w=800"
  },
  {
    id: 3,
    title: "Revels '26 Cultural Night",
    club: "Crescendo Music",
    date: "Dec 10, 2026",
    locationType: "Physical",
    views: 2150,
    image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&q=80&w=800"
  }
];

export const EventsPreview = () => {
  return (
    <section className="py-24 px-6 max-w-7xl mx-auto relative z-10 w-full">
      <div className="flex flex-col md:flex-row items-end justify-between mb-16 gap-6">
        <div>
          <h2 className="text-4xl md:text-5xl font-clash font-extrabold text-white relative inline-block">
            Upcoming Events
            <div className="absolute -bottom-3 left-0 right-1/2 h-1 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full" />
          </h2>
          <p className="mt-6 text-xl text-gray-400">Discover what's happening around campus.</p>
        </div>
        <a href="/events" className="text-cyan-400 hover:text-cyan-300 font-bold text-lg flex items-center group bg-white/5 px-6 py-3 rounded-full border border-white/10 backdrop-blur transition-all hover:bg-white/10">
          See All Events 
          <span className="ml-2 transform group-hover:translate-x-2 transition-transform">&rarr;</span>
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {dummyEvents.map((event, idx) => (
          <motion.div 
            key={event.id}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.6, delay: idx * 0.2 }}
            whileHover={{ y: -8, scale: 1.02 }}
            className="group relative rounded-[2rem] overflow-hidden bg-white/5 border border-white/10 backdrop-blur-xl shadow-xl hover:shadow-[0_20px_40px_rgba(236,72,153,0.15)] transition-all duration-300 flex flex-col h-full"
          >
            {/* Image container */}
            <div className="relative h-60 w-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-transparent to-transparent z-10 opacity-80" />
              <img 
                src={event.image} 
                alt={event.title}
                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
              />
              <div className="absolute top-5 right-5 z-20">
                <span className="px-4 py-1.5 rounded-full text-xs font-extrabold tracking-wider bg-pink-500 text-white shadow-lg uppercase">
                  {event.locationType}
                </span>
              </div>
            </div>

            {/* Content */}
            <div className="p-8 relative z-20 -mt-8 flex flex-col flex-grow">
              <div className="flex items-center space-x-2 text-sm text-cyan-400 font-bold mb-4 tracking-wide uppercase bg-black/50 w-fit px-4 py-1.5 rounded-full border border-cyan-500/20 backdrop-blur-md">
                <Calendar size={16} />
                <span>{event.date}</span>
              </div>
              
              <h3 className="text-2xl font-bold font-clash text-white mb-2 line-clamp-2 leading-tight">
                {event.title}
              </h3>
              
              <p className="text-gray-400 mb-8 font-medium text-lg">by {event.club}</p>
              
              <div className="flex items-center justify-between border-t border-white/10 pt-6 mt-auto">
                <div className="flex items-center text-gray-500 text-sm font-medium bg-white/5 px-3 py-1.5 rounded-full">
                  <Eye size={16} className="mr-2" />
                  {event.views} views
                </div>
                <a href={`/events/${event.id}`} className="bg-white/10 hover:bg-gradient-to-r hover:from-pink-500 hover:to-violet-500 text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all duration-300 hover:shadow-[0_0_15px_rgba(236,72,153,0.5)]">
                  Register
                </a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
};
