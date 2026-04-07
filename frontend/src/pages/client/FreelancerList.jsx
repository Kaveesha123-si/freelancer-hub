import { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { getFeaturedFreelancers, reset as resetAI } from '../../features/ai/aiSlice';
import { Search, Filter, Star, User, ArrowRight, MessageSquare, Briefcase, Award, MapPin, SearchCheck } from 'lucide-react';

const FreelancerList = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { recommendations, isLoading, isError, message } = useSelector((state) => state.ai);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSkill, setFilterSkill] = useState('All');

    useEffect(() => {
        dispatch(getFeaturedFreelancers());
        return () => dispatch(resetAI());
    }, [dispatch]);

    const allSkills = ['All', ...new Set(recommendations.flatMap(f => f.matchedSkills || []))];

    const filteredFreelancers = recommendations.filter(f => {
        const matchesSearch = f.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            f.role?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesSkill = filterSkill === 'All' || (f.matchedSkills || []).includes(filterSkill);
        return matchesSearch && matchesSkill;
    });

    return (
        <div className="w-full bg-[#fbfbfb] min-h-screen pb-20 font-sans">
            {/* Hero Search Section */}
            <div className="bg-[#003912] text-white pt-20 pb-24 px-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full -translate-y-24 translate-x-24 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/5 rounded-full translate-y-32 -translate-x-16 blur-2xl"></div>

                <div className="max-w-[1200px] mx-auto text-center relative z-10">
                    <h1 className="text-4xl md:text-5xl font-black mb-6 tracking-tight">Find the perfect expert <br /><span className="text-primary italic">for any project.</span></h1>
                    <p className="text-white/70 text-lg mb-10 max-w-2xl mx-auto">Browse our curated network of top-tier freelancers and agency partners, verified for quality and reliability.</p>

                    <div className="max-w-3xl mx-auto bg-white p-2 rounded-xl shadow-2xl flex flex-col md:flex-row gap-2">
                        <div className="flex-grow flex items-center px-4 gap-3 text-textDark border-b md:border-b-0 md:border-r border-border/50">
                            <Search className="text-[#b5b6ba]" size={20} />
                            <input
                                type="text"
                                placeholder="What service are you looking for today?"
                                className="w-full py-4 text-sm font-medium outline-none placeholder:text-[#b5b6ba]"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button className="bg-primary hover:bg-primaryHover text-white font-black px-10 py-4 rounded-lg transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs">
                            Search Now
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto px-6 -mt-12 relative z-20">
                {/* Filters Row */}
                <div className="bg-white border border-border/80 rounded-xl p-4 shadow-xl flex flex-wrap gap-4 items-center justify-between mb-12">
                    <div className="flex items-center gap-3">
                        <div className="bg-slate-50 p-2 rounded-lg text-[#62646a]"><Filter size={18} /></div>
                        <div className="flex gap-2">
                            {allSkills.slice(0, 6).map(skill => (
                                <button
                                    key={skill}
                                    onClick={() => setFilterSkill(skill)}
                                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all border ${filterSkill === skill ? 'bg-primary/10 border-primary text-primary' : 'bg-white border-border/60 text-[#62646a] hover:border-primary/30'}`}
                                >
                                    {skill}
                                </button>
                            ))}
                        </div>
                    </div>
                    <div className="text-xs font-bold text-[#b5b6ba] uppercase tracking-widest">
                        {filteredFreelancers.length} Experts found
                    </div>
                </div>

                {/* Freelancer Grid */}
                {isLoading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[1, 2, 3, 4, 5, 6].map(i => <div key={i} className="h-[400px] bg-white rounded-2xl border border-border/60 animate-pulse"></div>)}
                    </div>
                ) : filteredFreelancers.length === 0 ? (
                    <div className="text-center py-24 bg-white rounded-2xl border border-dashed border-border">
                        <div className="w-20 h-20 bg-slate-50 text-slate-300 rounded-full flex items-center justify-center mx-auto mb-6"><SearchCheck size={40} /></div>
                        <h3 className="text-xl font-bold text-textDark mb-2">No experts found</h3>
                        <p className="text-[#62646a] text-sm">Try adjusting your search or filters to find more talent.</p>
                        <button onClick={() => { setSearchTerm(''); setFilterSkill('All') }} className="mt-6 text-primary font-bold hover:underline">Clear all filters</button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {filteredFreelancers.map((freelancer) => (
                            <div key={freelancer.freelancerId} className="bg-white rounded-2xl border border-border/60 shadow-sm hover:shadow-2xl transition-all group overflow-hidden flex flex-col h-full border-b-4 border-b-transparent hover:border-b-primary">
                                <div className="p-8 flex-grow">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="relative">
                                            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center text-primary group-hover:scale-105 transition-transform overflow-hidden border border-border shadow-inner">
                                                {freelancer.avatar ? <img src={freelancer.avatar} alt={freelancer.name} className="w-full h-full object-cover" /> : <User size={32} />}
                                            </div>
                                            <div className="absolute -top-2 -right-2 bg-primary text-white p-1.5 rounded-lg shadow-lg border-2 border-white"><Award size={14} /></div>
                                        </div>
                                        <div className="text-right">
                                            <div className="flex items-center gap-1 font-black text-yellow-500 mb-1">
                                                <Star size={16} fill="currentColor" /> {freelancer.rating}
                                            </div>
                                            <p className="text-[10px] font-bold text-[#b5b6ba] uppercase tracking-widest">{freelancer.completedJobs || 0} Projects done</p>
                                        </div>
                                    </div>

                                    <h3 className="text-xl font-black text-textDark mb-1 group-hover:text-primary transition-colors">{freelancer.name}</h3>
                                    <p className="text-sm font-bold text-primary mb-4">{freelancer.role || 'Expert Freelancer'}</p>

                                    <p className="text-xs text-[#62646a] leading-relaxed mb-6 line-clamp-3 font-medium">
                                        {freelancer.bio || "Passionate about delivering high-quality results. Expert in finding creative solutions for complex problems with a focus on deadline adherence and clear communication."}
                                    </p>

                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {(freelancer.matchedSkills || []).slice(0, 4).map(skill => (
                                            <span key={skill} className="px-3 py-1 bg-slate-50 text-slate-500 text-[10px] font-bold rounded-lg uppercase tracking-tight border border-border/40">{skill}</span>
                                        ))}
                                    </div>
                                </div>

                                <div className="p-8 pt-0 mt-auto">
                                    <div className="flex items-center justify-between pt-6 border-t border-border/40">
                                        <div>
                                            <p className="text-[10px] font-bold text-[#b5b6ba] uppercase tracking-tighter mb-0.5">Starting at</p>
                                            <p className="font-black text-textDark text-xl">${freelancer.hourlyRate}/hr</p>
                                        </div>
                                        <button
                                            onClick={() => navigate('/client/post-job')}
                                            className="bg-[#222325] hover:bg-black text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all flex items-center gap-2 group-hover:translate-x-1"
                                        >
                                            Hire <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* CTA Section */}
            <div className="max-w-[1200px] mx-auto px-6 mt-24">
                <div className="bg-gradient-to-r from-primary/10 to-transparent border border-primary/20 rounded-3xl p-12 flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="max-w-xl">
                        <h2 className="text-3xl font-black text-textDark mb-4 tracking-tight leading-tight">Can't find the perfect match?</h2>
                        <p className="text-[#62646a] font-medium">Post your project requirements and let our AI matching engine find the elite experts tailored specifically to your needs.</p>
                    </div>
                    <button
                        onClick={() => navigate('/client/post-job')}
                        className="bg-primary text-white px-10 py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-1 transition-all shrink-0"
                    >
                        Launch a Project
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FreelancerList;
