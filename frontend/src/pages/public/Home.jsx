import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Zap, Globe, Shield, Sparkles, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { openAuthModal } from '../../features/ui/uiSlice';

const Home = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const [scrolled, setScrolled] = useState(false);
    const navigate = useNavigate();
    const scrollContainerRef = useRef(null);
    const heroVideoRef = useRef(null);
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50);
        };
        window.addEventListener('scroll', handleScroll);

        // Ensure hero video autoplays
        if (heroVideoRef.current) {
            heroVideoRef.current.defaultMuted = true;
            heroVideoRef.current.muted = true;
            heroVideoRef.current.play().catch(() => {
                // Autoplay was prevented, user interaction might be needed
            });
        }

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scroll = (direction) => {
        if (scrollContainerRef.current) {
            const scrollAmount = 400;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth'
            });
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/jobs?search=${encodeURIComponent(searchQuery)}`);
        }
    };

    const popularServices = [
        { title: 'AI Automation', image: 'https://images.pexels.com/photos/614117/pexels-photo-614117.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Programming' },
        { title: 'Brand Identity', image: 'https://images.pexels.com/photos/1595385/pexels-photo-1595385.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Design' },
        { title: 'Web Development', image: 'https://images.pexels.com/photos/1181675/pexels-photo-1181675.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Tech' },
        { title: 'Mobile Solutions', image: 'https://images.pexels.com/photos/1092671/pexels-photo-1092671.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Design' },
        { title: 'Content Strategy', image: 'https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Marketing' },
        { title: 'Data Analytics', image: 'https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=800', category: 'Business' },
    ];

    const categories = [
        { name: 'Graphics & Design', icon: '🎨' },
        { name: 'Programming & Tech', icon: '💻' },
        { name: 'Digital Marketing', icon: '📈' },
        { name: 'Video & Animation', icon: '🎬' },
        { name: 'Writing & Translation', icon: '✍️' },
        { name: 'Music & Audio', icon: '🎵' },
        { name: 'Business', icon: '💼' },
        { name: 'Data', icon: '📊' },
        { name: 'AI Services', icon: '🤖' },
    ];

    return (
        <div className="w-full bg-[#fdfdfd] font-sans selection:bg-primary/30">
            {/* Structured Data for SEO */}
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "WebSite",
                        "name": "WorkBridge",
                        "url": "https://workbridge.com",
                        "potentialAction": {
                            "@type": "SearchAction",
                            "target": "https://workbridge.com/jobs?search={search_term_string}",
                            "query-input": "required name=search_term_string"
                        }
                    })
                }}
            />

            {/* Hero Section - Official & Impactful */}
            <section className="relative w-full min-h-[90vh] flex flex-col items-center justify-center overflow-hidden pt-20">
                {/* Background Aesthetics */}
                <div className="absolute inset-0 z-0">
                    <video
                        ref={heroVideoRef}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="absolute inset-0 w-full h-full object-cover"
                        poster="https://images.pexels.com/photos/3182811/pexels-photo-3182811.jpeg?auto=compress&cs=tinysrgb&w=1600"
                    >
                        <source src="https://images.pexels.com/video-files/3129671/3129671-uhd_2560_1440_30fps.mp4" type="video/mp4" />
                    </video>
                    {/* Dark transparent overlay for text readability */}
                    <div className="absolute inset-0 bg-black/60"></div>
                </div>

                <div className="w-full max-w-7xl mx-auto px-6 z-10 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    <div className="space-y-8 text-left">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-bold tracking-widest uppercase mb-4 animate-fade-in">
                            <Sparkles className="w-3 h-3 text-primary" />
                            <span>The New Era of Freelance</span>
                        </div>

                        <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.1] tracking-tight">
                            Connect with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-300">Elite Talent</span> Across the Globe.
                        </h1>

                        <p className="text-lg md:text-xl text-white/80 max-w-xl leading-relaxed">
                            WorkBridge is the premiere marketplace where visionaries meet creators. Precision-engineered matching to scale your business.
                        </p>

                        <div className="flex items-center gap-2 max-w-2xl bg-white rounded-2xl p-2 shadow-2xl transition-all hover:ring-4 hover:ring-primary/20">
                            <div className="flex-grow flex items-center px-4">
                                <Search className="w-5 h-5 text-gray-400 mr-3" />
                                <input
                                    type="text"
                                    placeholder="Try 'AI Logo Design' or 'Full Stack Developer'"
                                    className="w-full py-4 text-gray-800 bg-transparent outline-none text-lg placeholder:text-gray-400"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <button
                                onClick={() => dispatch(openAuthModal('register'))}
                                className="bg-[#023b26] text-white px-8 py-4 rounded-xl font-bold flex items-center gap-2 hover:bg-[#034d31] transition-all transform active:scale-95 whitespace-nowrap"
                            >
                                Get Started
                                <ArrowRight className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-6 pt-4 text-white/60 text-sm font-medium">
                            <span className="text-white/40 uppercase tracking-widest text-xs">Innovation focus</span>
                            <div className="flex gap-8 items-center opacity-40">
                                <span className="text-sm font-bold tracking-tighter">AI-POWERED</span>
                                <span className="text-sm font-bold tracking-tighter">GLOBAL SCALE</span>
                                <span className="text-sm font-bold tracking-tighter">TOTAL SECURITY</span>
                            </div>
                        </div>
                    </div>

                    {/* Right side removed to allow full background focus */}
                    <div className="hidden lg:block"></div>
                </div>
            </section>

            {/* Trusted By Bar */}
            <section className="py-8 bg-white border-b border-gray-100 overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-wrap justify-between items-center gap-8 md:gap-12 opacity-50 grayscale hover:grayscale-0 transition-all duration-700">
                        <span className="text-gray-400 font-bold text-xs uppercase tracking-[0.2em] mb-4 md:mb-0 w-full md:w-auto text-center md:text-left">Trusted by the world's best</span>
                        <span className="text-2xl font-black tracking-tighter">META</span>
                        <span className="text-2xl font-black tracking-tighter">Google</span>
                        <span className="text-2xl font-black tracking-tighter">NETFLIX</span>
                        <span className="text-2xl font-black tracking-tighter">P&G</span>
                        <span className="text-2xl font-black tracking-tighter">PayPal</span>
                        <span className="text-2xl font-black tracking-tighter">SAMSUNG</span>
                    </div>
                </div>
            </section>

            {/* Popular Services - Premium Carousel */}
            <section className="pt-12 pb-4 max-w-[1400px] mx-auto px-6">
                <div className="flex justify-between items-end mb-12">
                    <div className="space-y-2">
                        <h2 className="text-4xl font-bold text-[#0a2540] tracking-tight">Popular Services</h2>
                        <p className="text-gray-500 font-medium">Curated talent categories based on market demand.</p>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={() => scroll('left')} className="p-3 rounded-full border border-gray-200 hover:border-primary hover:text-primary transition-all active:scale-90">
                            <ChevronLeft className="w-6 h-6" />
                        </button>
                        <button onClick={() => scroll('right')} className="p-3 rounded-full border border-gray-200 hover:border-primary hover:text-primary transition-all active:scale-90">
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </div>
                </div>

                <div
                    ref={scrollContainerRef}
                    className="flex gap-6 overflow-x-auto pb-8 hide-scrollbar snap-x scroll-smooth"
                >
                    {popularServices.map((service, idx) => (
                        <div key={idx} className="min-w-[280px] group cursor-pointer snap-start">
                            <div className="relative h-[400px] rounded-[32px] overflow-hidden mb-4 shadow-lg">
                                <img src={service.image} alt={service.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                                <div className="absolute bottom-6 left-6 text-white space-y-1">
                                    <span className="text-[10px] uppercase tracking-widest font-bold text-primary px-2 py-0.5 bg-white/10 backdrop-blur-md rounded-full">
                                        {service.category}
                                    </span>
                                    <h3 className="text-xl font-bold">{service.title}</h3>
                                </div>
                                <div className="absolute top-6 right-6 p-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20 text-white opacity-0 group-hover:opacity-100 transition-all transform translate-y-2 group-hover:translate-y-0">
                                    <ArrowRight className="w-5 h-5" />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Value Propositions - Clean & Corporate */}
            <section className="pt-4 pb-12 bg-white border-y border-gray-100">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center max-w-3xl mx-auto mb-8 space-y-4">
                        <h2 className="text-4xl md:text-5xl font-bold text-[#0a2540] tracking-tight">Scale your vision with confidence</h2>
                        <p className="text-lg text-gray-600">We provide the infrastructure for growth, connecting you with verified professionals who deliver results.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        {[
                            { icon: <Zap className="w-8 h-8" />, title: "Lightning Fast Matching", desc: "Our AI-driven algorithms identify the perfect candidate for your specific requirements in seconds." },
                            { icon: <Shield className="w-8 h-8" />, title: "Secure Transactions", desc: "Enterprise-grade security and escrow systems protect your payments. Only pay when you're satisfied." },
                            { icon: <Globe className="w-8 h-8" />, title: "Global Talent Pool", desc: "Access the top 3% of experts from every corner of the world, ready to start immediately." }
                        ].map((item, idx) => (
                            <div key={idx} className="p-10 rounded-[40px] bg-gray-50 border border-gray-100 transition-all hover:bg-white hover:shadow-2xl hover:-translate-y-2 group">
                                <div className="w-16 h-16 rounded-2xl bg-white shadow-sm flex items-center justify-center text-primary mb-8 transition-transform group-hover:scale-110 group-hover:rotate-3">
                                    {item.icon}
                                </div>
                                <h4 className="text-2xl font-bold text-[#0a2540] mb-4">{item.title}</h4>
                                <p className="text-gray-600 leading-relaxed font-medium">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* How It Works - Step by Step */}
            <section className="py-24 bg-[#0a2540] text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-[120px] rounded-full translate-x-1/2"></div>
                <div className="max-w-7xl mx-auto px-6 relative z-10">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-20 gap-8">
                        <div className="space-y-4">
                            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">How WorkBridge Works</h2>
                            <p className="text-white/60 text-lg max-w-xl font-medium">The fastest way to take your project from concept to completion.</p>
                        </div>
                        <Link to="/register" className="bg-primary text-white px-8 py-4 rounded-xl font-bold hover:bg-primaryHover transition-all">Get Started Now</Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-16">
                        {[
                            { step: "01", title: "Post a Request", desc: "Tell us about your project. Our AI helps you define the scope and find the right category." },
                            { step: "02", title: "Choose Your Pro", desc: "Browse tailored recommendations or receive proposals from the world's top 3% of talent." },
                            { step: "03", title: "Launch with Confidence", desc: "Collaboration is easy with built-in tools. Scale your business and get results fast." }
                        ].map((item, idx) => (
                            <div key={idx} className="space-y-6 group">
                                <div className="text-6xl font-black text-white/10 group-hover:text-primary/20 transition-colors duration-500">{item.step}</div>
                                <h4 className="text-2xl font-bold">{item.title}</h4>
                                <p className="text-white/60 leading-relaxed text-[15px] font-medium">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Why WorkBridge Section - Interactive Layout */}
            <section className="py-10 bg-[#fafbff] overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
                        <div className="relative order-2 lg:order-1">
                            {/* High-end decorative graphics */}
                            <div className="absolute -top-10 -right-10 w-full h-full bg-primary/5 rounded-[80px] -rotate-3 border border-primary/10"></div>
                            <div className="relative z-10 grid grid-cols-2 gap-6">
                                <div className="space-y-6">
                                    <div className="aspect-[4/5] rounded-[40px] overflow-hidden shadow-xl mt-12 bg-white">
                                        <img src="https://images.pexels.com/photos/1181467/pexels-photo-1181467.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Work 1" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="aspect-square rounded-[40px] overflow-hidden shadow-xl bg-white">
                                        <img src="https://images.pexels.com/photos/3183186/pexels-photo-3183186.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Work 2" className="w-full h-full object-cover" />
                                    </div>
                                </div>
                                <div className="space-y-6">
                                    <div className="aspect-square rounded-[40px] overflow-hidden shadow-xl bg-white">
                                        <img src="https://images.pexels.com/photos/3182743/pexels-photo-3182743.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Work 3" className="w-full h-full object-cover" />
                                    </div>
                                    <div className="aspect-[4/5] rounded-[40px] overflow-hidden shadow-xl bg-white mb-12">
                                        <img src="https://images.pexels.com/photos/3183197/pexels-photo-3183197.jpeg?auto=compress&cs=tinysrgb&w=600" alt="Work 4" className="w-full h-full object-cover" />
                                    </div>
                                </div>
                            </div>

                        </div>

                        <div className="space-y-10 order-1 lg:order-2">
                            <div className="space-y-6">
                                <h2 className="text-5xl font-bold text-[#0a2540] leading-tight">Beyond a Platform: <br /><span className="text-primary italic font-serif">Your Success Engine</span></h2>
                                <p className="text-xl text-gray-600 leading-relaxed font-medium">
                                    We don't just facilitate gigs. We empower the next generation of business and creative collaboration through technology and human-centric design.
                                </p>
                            </div>

                            <div className="space-y-6">
                                {[
                                    { title: "Enterprise Grade", desc: "The same security and infrastructure used by Fortune 500 companies, available for every project size." },
                                    { title: "24/7 Concierge", desc: "Dedicated success managers to ensure your high-value projects are executed flawlessly." },
                                    { title: "AI-Powered Insights", desc: "Real-time market analytics to help you price projects and find talent more effectively." }
                                ].map((feature, idx) => (
                                    <div key={idx} className="flex gap-4 items-start">
                                        <div className="mt-1 p-1 bg-primary/10 rounded-lg text-primary">
                                            <CheckCircle2 className="w-6 h-6" />
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold text-[#0a2540]">{feature.title}</h4>
                                            <p className="text-gray-500 font-medium leading-relaxed">{feature.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <button
                                onClick={() => dispatch(openAuthModal('register'))}
                                className="inline-flex items-center gap-3 bg-[#0a2540] text-white px-10 py-5 rounded-2xl font-bold hover:bg-black transition-all shadow-xl group"
                            >
                                Start Your Project
                                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                            </button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Testimonials - Success Stories */}
            <section className="py-24 bg-white relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="flex flex-col items-center text-center mb-16 space-y-4">
                        <div className="w-12 h-1 bg-primary rounded-full"></div>
                        <h2 className="text-4xl md:text-5xl font-bold text-[#0a2540] tracking-tight">Real Stories from Real Clients</h2>
                        <p className="text-gray-500 text-lg max-w-2xl font-medium">See how businesses are scaling their creative output with WorkBridge.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {[
                            {
                                name: "Sarah Jenkins",
                                role: "CPO @ Fintech Hub",
                                quote: "Finding a specialized developer for our high-load banking API used to take months. With WorkBridge, we had 3 highly-qualified candidates in 48 hours.",
                                avatar: "https://i.pravatar.cc/150?u=sarah"
                            },
                            {
                                name: "Alex Rivera",
                                role: "Founder @ EcoWear",
                                quote: "The brand identity WorkBridge freelancers created for us was beyond our expectations. It feels high-end, premium, and exactly what our market needed.",
                                avatar: "https://i.pravatar.cc/150?u=alex"
                            },
                            {
                                name: "Marcus Chen",
                                role: "Director @ Vision Media",
                                quote: "The AI recommendations are scary accurate. It's like having a full-time recruiter who knows every freelancer on Earth by name.",
                                avatar: "https://i.pravatar.cc/150?u=marcus"
                            }
                        ].map((t, idx) => (
                            <div key={idx} className="p-10 rounded-[40px] bg-gray-50 border border-gray-100 flex flex-col justify-between hover:shadow-2xl transition-all duration-500 group">
                                <div className="space-y-6">
                                    <div className="flex text-primary">
                                        {[1, 2, 3, 4, 5].map(s => <Sparkles key={s} className="w-4 h-4 fill-primary" />)}
                                    </div>
                                    <p className="text-[#0a2540] text-lg font-bold leading-relaxed italic">"{t.quote}"</p>
                                </div>
                                <div className="flex items-center gap-4 mt-10">
                                    <img src={t.avatar} className="w-12 h-12 rounded-full border-2 border-white shadow-md group-hover:scale-110 transition-transform" alt={t.name} />
                                    <div>
                                        <h5 className="font-bold text-[#0a2540]">{t.name}</h5>
                                        <p className="text-sm text-gray-400 font-medium">{t.role}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Categories - Editorial Layout */}
            <section className="py-10 max-w-7xl mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-6">
                    <h2 className="text-4xl font-bold text-[#0a2540] tracking-tight text-center md:text-left">Explore the Full Ecosystem</h2>
                    <Link to="/categories" className="text-primary font-bold flex items-center gap-2 hover:gap-4 transition-all uppercase tracking-widest text-xs">
                        View all 700+ Categories <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-9 gap-4">
                    {categories.map((category, idx) => (
                        <Link
                            to={`/categories/${category.name.toLowerCase().replace(/ & /g, '-').replace(/ /g, '-')}`}
                            key={idx}
                            className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 rounded-[32px] transition-all hover:bg-emerald-50 hover:border-emerald-200 hover:shadow-xl hover:-translate-y-2 group"
                        >
                            <span className="text-3xl mb-4 transition-all group-hover:scale-125 transform">{category.icon}</span>
                            <span className="text-[11px] font-bold text-[#0a2540] text-center uppercase tracking-wider group-hover:text-primary transition-colors">{category.name}</span>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Final CTA - Immersive Emerald */}
            <section className="px-6 pb-16">
                <div className="max-w-7xl mx-auto relative h-[500px] rounded-[60px] overflow-hidden flex items-center justify-center text-center px-10">
                    <div className="absolute inset-0">
                        <img
                            src="https://images.pexels.com/photos/1181676/pexels-photo-1181676.jpeg?auto=compress&cs=tinysrgb&w=1600"
                            className="w-full h-full object-cover grayscale brightness-[0.2]"
                            alt="Join CTA background"
                        />
                        <div className="absolute inset-0 bg-gradient-to-tr from-[#012a1a] via-[#012a1a]/95 to-transparent"></div>
                    </div>

                    <div className="relative z-10 space-y-8 animate-fade-in">
                        <h2 className="text-5xl md:text-6xl font-bold text-white tracking-tight">
                            Ready to build your <br />
                            <span className="text-primary italic font-serif">future?</span>
                        </h2>
                        <p className="text-xl text-white/70 max-w-2xl mx-auto font-medium lead-relaxed">
                            Join the network that delivers excellence. Sign up today and get access to the world's most talented creators.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <button
                                onClick={() => dispatch(openAuthModal('register'))}
                                className="bg-primary text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-primaryHover transition-all shadow-2xl hover:scale-105"
                            >
                                Create Your Account
                            </button>
                            <Link to="/jobs" className="bg-white/10 backdrop-blur-xl border border-white/20 text-white px-10 py-5 rounded-2xl font-bold text-lg hover:bg-white/20 transition-all">
                                Post a Job
                            </Link>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Home;
