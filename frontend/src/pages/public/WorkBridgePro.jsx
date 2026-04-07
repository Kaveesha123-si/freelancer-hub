import { useEffect } from 'react';
import { Link } from 'react-router-dom';

const WorkBridgePro = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const features = [
        {
            title: "VIP Talent Pools",
            description: "Instant access to the top 1% of global freelancers, pre-vetted for enterprise-scale projects and complex technical requirements.",
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
            )
        },
        {
            title: "24/7 Priority Support",
            description: "A dedicated success manager and around-the-clock priority assistance to ensure your mission-critical operations never stall.",
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
            )
        },
        {
            title: "Advanced Management tools",
            description: "Custom dashboards, advanced milestone tracking, and shared workspace environments designed for high-performing teams.",
            icon: (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            )
        }
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative h-[80vh] flex items-center justify-center overflow-hidden bg-[#0a4226]">
                {/* Decorative Elements */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[120px] -mr-48 -mt-48 animate-pulse"></div>
                <div className="absolute bottom-0 left-0 w-96 h-96 bg-primary/10 rounded-full blur-[120px] -ml-48 -mb-48 animate-pulse" style={{ animationDelay: '2s' }}></div>

                <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
                    <div className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-md rounded-full text-white/90 text-xs font-bold uppercase tracking-[0.3em] mb-8 border border-white/20">
                        Enterprise Grade
                    </div>
                    <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 tracking-tighter leading-tight">
                        Experience the Elite Standard <br />
                        <span className="font-cursive text-primary drop-shadow-sm">WorkBridge Pro</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-white/80 max-w-3xl mx-auto leading-relaxed mb-12">
                        Designed for high-growth teams and visionary companies who demand nothing less than perfection. Access the world's finest talent with absolute precision.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                        <Link to="/register" className="w-full sm:w-auto px-10 py-4 bg-primary text-white font-bold rounded-lg hover:bg-primaryHover transition-all shadow-xl shadow-primary/20 hover:scale-105 active:scale-95 text-lg">
                            Get Pro Access
                        </Link>
                        <Link to="/" className="w-full sm:w-auto px-10 py-4 bg-white/10 backdrop-blur-md text-white border border-white/20 font-bold rounded-lg hover:bg-white/20 transition-all text-lg">
                            See Pricing
                        </Link>
                    </div>
                </div>

                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
            </section>

            {/* Features Grid */}
            <section className="py-32 px-6 lg:px-12 max-w-[1400px] mx-auto">
                <div className="text-center mb-24">
                    <h2 className="text-4xl md:text-5xl font-bold text-textDark mb-6 tracking-tight">Everything you need to scale</h2>
                    <p className="text-xl text-[#62646a] max-w-2xl mx-auto">Exclusive features built specifically for enterprises and professional agencies.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                    {features.map((feature, index) => (
                        <div key={index} className="p-10 rounded-[32px] bg-surface border border-border group hover:border-primary/30 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-500">
                            <div className="w-16 h-16 bg-primary text-white rounded-2xl flex items-center justify-center mb-8 shadow-lg shadow-primary/20 group-hover:scale-110 transition-transform">
                                {feature.icon}
                            </div>
                            <h3 className="text-2xl font-bold text-textDark mb-4">{feature.title}</h3>
                            <p className="text-[#62646a] leading-relaxed text-lg">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Visual Callout */}
            <section className="py-20 px-6 lg:px-12">
                <div className="max-w-[1400px] mx-auto bg-[#0a4226] rounded-[60px] p-12 lg:p-24 relative overflow-hidden flex flex-col items-center text-center">
                    <div className="absolute top-0 right-0 w-full h-full opacity-20" style={{ backgroundImage: 'url("https://images.pexels.com/photos/3183153/pexels-photo-3183153.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=1")', backgroundSize: 'cover', backgroundPosition: 'center' }}></div>
                    <div className="absolute inset-0 bg-[#0a4226]/90"></div>

                    <div className="relative z-10 max-w-3xl">
                        <h2 className="text-4xl md:text-6xl font-bold text-white mb-8 tracking-tight">Ready to bridge the gap <br /> to excellence?</h2>
                        <p className="text-xl text-white/70 mb-12 leading-relaxed">Join the world's most successful teams and unlock the full potential of high-end freelance collaboration.</p>
                        <Link to="/register" className="inline-block px-12 py-4 bg-white text-[#0a4226] font-bold rounded-full hover:bg-white/90 transition-all text-xl shadow-2xl hover:scale-105 active:scale-95">
                            Connect with a Pro Expert
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer Padding */}
            <div className="py-12"></div>
        </div>
    );
};

export default WorkBridgePro;
