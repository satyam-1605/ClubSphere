import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, MessageSquare } from 'lucide-react';

export const AISection = () => {
  return (
    <section className="py-32 relative z-10 w-full overflow-hidden mt-10">
      {/* Background Gradients */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-violet-900/10 to-transparent z-0 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] md:w-[800px] h-[300px] md:h-[400px] bg-pink-500/20 blur-[130px] rounded-full z-0 pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-[400px] md:w-[500px] h-[200px] md:h-[300px] bg-violet-600/20 blur-[110px] rounded-full z-0 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row items-center justify-between gap-16">
        <div className="w-full md:w-1/2">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="w-20 h-20 rounded-[1.5rem] bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center mb-10 shadow-[0_0_40px_rgba(236,72,153,0.4)] relative">
              <div className="absolute inset-0 rounded-[1.5rem] border border-white/50 mix-blend-overlay"></div>
              <Sparkles size={36} className="text-white relative z-10" />
            </div>
            
            <h2 className="text-5xl md:text-7xl font-clash font-extrabold text-white mb-8 leading-[1.1] tracking-tight">
              Powered by <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">
                Artificial Intelligence
              </span>
            </h2>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-12 leading-relaxed font-medium">
              Get personalized club and event recommendations perfectly tailored to your interests and skills. ClubSphere's AI understands what you love.
            </p>

            <div className="flex flex-col sm:flex-row gap-5">
              <div className="px-6 py-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center gap-4 hover:bg-white/10 transition-colors cursor-default shadow-lg">
                <div className="p-3.5 bg-violet-500/20 rounded-xl text-violet-400">
                  <Sparkles size={24} />
                </div>
                <span className="text-white font-bold text-lg">Smart Recommendations</span>
              </div>
              <div className="px-6 py-5 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-xl flex items-center gap-4 hover:bg-white/10 transition-colors cursor-default shadow-lg">
                <div className="p-3.5 bg-pink-500/20 rounded-xl text-pink-400">
                  <MessageSquare size={24} />
                </div>
                <span className="text-white font-bold text-lg">AI FAQ Assistant</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Visual Graphic Representation */}
        <div className="w-full md:w-1/2 relative min-h-[450px]">
          <motion.div 
            className="absolute inset-0 border border-white/10 rounded-[2rem] bg-black/40 backdrop-blur-2xl flex items-center justify-center p-10 overflow-hidden shadow-2xl"
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          >
            {/* Holographic interface decoration */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-violet-500 to-transparent opacity-60" />
            <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-pink-500 to-transparent opacity-30" />
            
            <div className="flex flex-col gap-6 w-full">
              <div className="w-3/4 h-10 bg-white/5 rounded-xl animate-pulse border border-white/5" />
              <div className="w-full h-28 bg-white/5 rounded-2xl border border-white/10 flex items-center p-6 gap-6 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-1 h-full bg-violet-500" />
                 <div className="w-14 h-14 rounded-full bg-violet-500/20 flex-shrink-0" />
                 <div className="flex-1 space-y-3">
                    <div className="w-1/2 h-4 bg-white/20 rounded-md" />
                    <div className="w-5/6 h-3 bg-white/10 rounded-md" />
                 </div>
              </div>
              <div className="w-full h-28 bg-white/5 rounded-2xl border border-white/10 flex items-center p-6 gap-6 relative overflow-hidden">
                 <div className="absolute top-0 left-0 w-1 h-full bg-pink-500" />
                 <div className="w-14 h-14 rounded-full bg-pink-500/20 flex-shrink-0" />
                 <div className="flex-1 space-y-3">
                    <div className="w-2/3 h-4 bg-white/20 rounded-md" />
                    <div className="w-4/5 h-3 bg-white/10 rounded-md" />
                 </div>
              </div>
              <div className="flex justify-end gap-3 mt-2">
                 <div className="w-28 h-10 bg-pink-500/20 rounded-full border border-pink-500/30" />
                 <div className="w-32 h-10 bg-violet-500/20 rounded-full border border-violet-500/30" />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
