import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Bell, 
  User, 
  Flame, 
  Clock, 
  Plus, 
  Heart, 
  Zap, 
  X,
  MessageSquare,
  Share2
} from 'lucide-react';
import { Spill, INITIAL_SPILLS } from './types';
import { getSupabase } from './supabase';

export default function App() {
  const [spills, setSpills] = useState<Spill[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSpillContent, setNewSpillContent] = useState('');
  const [filter, setFilter] = useState<'hot' | 'new'>('new');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSpills();
  }, [filter]);

  const fetchSpills = async () => {
    setLoading(true);
    try {
      let query = getSupabase()
        .from('user')
        .select('*');

      if (filter === 'hot') {
        query = query.order('like', { ascending: false });
      } else {
        query = query.order('created_at', { ascending: false });
      }

      const { data, error } = await query;

      if (error) throw error;

      if (data) {
        const mappedSpills: Spill[] = data.map((item: any) => ({
          id: (item.id || item.spill || Math.random()).toString(),
          content: item.spill || '',
          vibes: item.like || 0,
          timestamp: item.created_at 
            ? new Date(item.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : 'Unknown',
          type: 'text'
        }));
        setSpills(mappedSpills);
      }
    } catch (error) {
      console.error('Error fetching spills:', error);
      // Fallback to initial spills if DB is empty or error
      if (spills.length === 0) setSpills(INITIAL_SPILLS);
    } finally {
      setLoading(false);
    }
  };

  const handleAddSpill = async () => {
    if (!newSpillContent.trim()) return;
    
    try {
      const { data, error } = await getSupabase()
        .from('user')
        .insert([
          { spill: newSpillContent, like: 0 }
        ])
        .select();

      if (error) throw error;

      if (data && data[0]) {
        const newItem = data[0];
        const newSpill: Spill = {
          id: (newItem.id || newItem.spill || Date.now()).toString(),
          content: newItem.spill || '',
          vibes: newItem.like || 0,
          timestamp: 'Just now',
          type: 'text'
        };
        setSpills([newSpill, ...spills]);
      }
      
      setNewSpillContent('');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Error adding spill:', error);
      alert('Failed to manifest your secret. Is Supabase configured?');
    }
  };

  const handleLike = async (id: string) => {
    try {
      const spillToUpdate = spills.find(s => s.id === id);
      if (!spillToUpdate) return;

      const { error } = await getSupabase()
        .from('user')
        .update({ like: spillToUpdate.vibes + 1 })
        .eq('id', id);

      if (error) throw error;

      setSpills(spills.map(s => 
        s.id === id ? { ...s, vibes: s.vibes + 1 } : s
      ));
    } catch (error) {
      console.error('Error liking spill:', error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <nav className="bg-spill-purple comic-border border-t-0 border-x-0 sticky top-0 z-50 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <div className="bg-white p-1 comic-border rotate-[-5deg]">
              <MessageSquare className="text-black fill-black" size={24} />
            </div>
            <h1 className="font-display text-4xl text-black tracking-tighter italic">SPILL</h1>
          </div>
          
          <div className="hidden md:flex items-center bg-white comic-border px-3 py-1 gap-2 w-64 lg:w-96">
            <Search className="text-black" size={18} />
            <input 
              type="text" 
              placeholder="SEARCH THE VOID..." 
              className="bg-transparent border-none outline-none text-black font-display text-sm w-full placeholder:text-black/50"
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-6 font-display text-black text-lg">
            <a href="#" className="hover:underline">HOME</a>
            <a href="#" className="hover:underline">DREAMS</a>
            <a href="#" className="hover:underline">BUBBLES</a>
          </div>
          
          <div className="flex items-center gap-2">
            <button className="bg-spill-yellow p-2 comic-border hover:scale-110 transition-transform">
              <Bell className="text-black fill-black" size={20} />
            </button>
            <button className="bg-white p-2 comic-border hover:scale-110 transition-transform">
              <User className="text-black fill-black" size={20} />
            </button>
          </div>
        </div>
      </nav>

      <div className="flex flex-1 relative overflow-hidden">
        {/* Sidebar */}
        <aside className="fixed left-4 top-24 flex flex-col gap-4 z-40">
          <button 
            onClick={() => setFilter('hot')}
            className={`flex flex-col items-center gap-1 group ${filter === 'hot' ? 'scale-110' : ''}`}
          >
            <div className={`${filter === 'hot' ? 'bg-spill-yellow' : 'bg-white'} p-3 comic-border group-hover:bg-spill-yellow transition-colors`}>
              <Flame className="text-black fill-black" size={24} />
            </div>
            <span className="font-display text-black bg-spill-yellow px-2 text-xs comic-border">HOT</span>
          </button>
          
          <button 
            onClick={() => setFilter('new')}
            className={`flex flex-col items-center gap-1 group ${filter === 'new' ? 'scale-110' : ''}`}
          >
            <div className={`${filter === 'new' ? 'bg-spill-purple' : 'bg-white'} p-3 comic-border group-hover:bg-spill-purple transition-colors`}>
              <Clock className="text-black fill-black" size={24} />
            </div>
            <span className="font-display text-black bg-spill-purple px-2 text-xs comic-border">NEW</span>
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 md:pl-24 pb-32">
          <div className="max-w-6xl mx-auto">
            <div className="flex items-center justify-center mb-12">
              <div className="relative">
                <div className="absolute inset-0 bg-spill-purple translate-x-1 translate-y-1 -z-10" />
                <h2 className="font-display text-5xl text-zinc-400 bg-black px-8 py-2 comic-border uppercase italic tracking-tighter">
                  RECENT SPILLS
                </h2>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
              {loading ? (
                <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                  <Zap className="text-spill-yellow animate-bounce" size={48} />
                  <p className="font-display text-2xl text-zinc-400 uppercase italic">COMMUNING WITH THE VOID...</p>
                </div>
              ) : spills.length === 0 ? (
                <div className="col-span-full flex flex-col items-center justify-center py-20 gap-4">
                  <MessageSquare className="text-zinc-600" size={48} />
                  <p className="font-display text-2xl text-zinc-400 uppercase italic">THE VOID IS SILENT... FOR NOW.</p>
                </div>
              ) : (
                spills.map((spill, index) => (
                  <motion.div
                    key={spill.id}
                    initial={{ opacity: 0, y: 20, rotate: index % 2 === 0 ? -2 : 2 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.02, rotate: 0 }}
                    className="relative"
                  >
                    {spill.type === 'text' ? (
                      <div className="speech-bubble min-h-[180px] flex flex-col justify-between">
                        <p className="font-comic text-xl font-bold leading-tight">
                          "{spill.content}"
                        </p>
                        <div className="flex items-center justify-between mt-4">
                          <span className="text-xs font-display opacity-50 uppercase">{spill.timestamp}</span>
                          <button 
                            onClick={() => handleLike(spill.id)}
                            className="bg-spill-pink text-zinc-400 px-3 py-1 comic-border flex items-center gap-1 hover:scale-105 transition-transform"
                          >
                            <Heart size={14} fill="currentColor" />
                            <span className="font-display text-sm uppercase">VIBE!</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white p-2 comic-border">
                        <div className="relative aspect-square overflow-hidden comic-border border-2">
                          <img 
                            src={spill.imageUrl} 
                            alt="Spill" 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute top-2 right-2 bg-spill-purple text-zinc-400 px-2 py-0.5 comic-border text-[10px] font-display">
                            {spill.timestamp}
                          </div>
                        </div>
                        <div className="p-3">
                          <p className="font-display text-black text-lg leading-none mb-4 uppercase">
                            "{spill.content}"
                          </p>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1">
                              <Zap size={14} className="text-spill-yellow fill-spill-yellow" />
                              <span className="text-black font-display text-sm">{spill.vibes}</span>
                            </div>
                            <button 
                              onClick={() => handleLike(spill.id)}
                              className="bg-black text-zinc-400 px-3 py-1 comic-border flex items-center gap-1"
                            >
                              <Heart size={14} />
                              <span className="font-display text-sm uppercase">{spill.vibes}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </main>

        {/* Floating Action Button */}
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 z-50">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-spill-yellow text-black px-8 py-4 comic-border flex items-center gap-3 hover:scale-105 transition-transform group"
          >
            <Plus className="group-hover:rotate-90 transition-transform" />
            <span className="font-display text-2xl uppercase italic">SPILL A SECRET</span>
          </button>
          
          <div className="hidden md:flex bg-white p-4 comic-border items-center gap-6">
            <div className="flex items-center gap-2">
              <Zap className="text-spill-purple fill-spill-purple" size={20} />
              <div className="flex flex-col leading-none">
                <span className="font-display text-black text-xs uppercase">VIBE: POP-</span>
                <span className="font-display text-black text-xs uppercase">ART COMIC</span>
              </div>
            </div>
            <div className="w-[2px] h-8 bg-black/20" />
            <div className="flex items-center gap-2">
              <User className="text-black/40" size={20} />
              <div className="flex flex-col leading-none">
                <span className="font-display text-black text-xs uppercase">12.4K</span>
                <span className="font-display text-black text-xs uppercase">ANONYMOUS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Ticker */}
        <div className="fixed bottom-0 w-full bg-black py-1 overflow-hidden">
          <div className="flex whitespace-nowrap animate-marquee font-display text-zinc-400 text-sm italic uppercase tracking-widest gap-8">
            <span>KABOOM! WHISPERS FROM THE VOID...</span>
            <span>KABOOM! WHISPERS FROM THE VOID...</span>
            <span>KABOOM! WHISPERS FROM THE VOID...</span>
            <span>KABOOM! WHISPERS FROM THE VOID...</span>
            <span>KABOOM! WHISPERS FROM THE VOID...</span>
            <span>KABOOM! WHISPERS FROM THE VOID...</span>
          </div>
        </div>
      </div>

      {/* Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-spill-dark/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, rotate: -5 }}
              animate={{ scale: 1, opacity: 1, rotate: 0 }}
              exit={{ scale: 0.9, opacity: 0, rotate: 5 }}
              className="relative bg-white w-full max-w-2xl comic-border p-8 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-spill-purple" />
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-black hover:rotate-90 transition-transform"
              >
                <X size={32} />
              </button>

              <div className="flex flex-col items-center gap-6">
                <div className="bg-spill-purple text-zinc-400 px-4 py-1 comic-border rotate-[-2deg]">
                  <h2 className="font-display text-2xl uppercase italic">WHISPER TO THE VOID</h2>
                </div>
                
                <div className="w-full relative">
                  <div className="bg-spill-purple absolute inset-0 translate-x-2 translate-y-2 comic-border -z-10" />
                  <textarea 
                    value={newSpillContent}
                    onChange={(e) => setNewSpillContent(e.target.value)}
                    placeholder="DEEPEST SECRETS GO HERE..."
                    className="w-full h-48 bg-white comic-border p-6 font-comic text-2xl font-bold placeholder:text-black/20 outline-none resize-none"
                  />
                </div>

                <button 
                  onClick={handleAddSpill}
                  className="bg-spill-purple text-zinc-400 px-12 py-4 comic-border flex items-center gap-3 hover:scale-105 transition-transform group"
                >
                  <Zap className="text-spill-yellow fill-spill-yellow group-hover:animate-pulse" />
                  <span className="font-display text-3xl uppercase italic tracking-tighter">MANIFEST!</span>
                  <Zap className="text-spill-yellow fill-spill-yellow group-hover:animate-pulse" />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 20s linear infinite;
        }
      `}} />
    </div>
  );
}
