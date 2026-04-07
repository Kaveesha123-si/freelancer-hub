import { useParams, Link } from 'react-router-dom';
import { SERVICES_DATA } from '../../constants/serviceConstants';

const ServiceDetail = () => {
    const { serviceId } = useParams();
    const service = SERVICES_DATA[serviceId];

    if (!service) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-background p-6">
                <h2 className="text-3xl font-bold text-textDark mb-4">Service Not Found</h2>
                <p className="text-textDark/60 mb-8 text-center max-w-md">The service you are looking for does not exist or has been removed. Explore our other talented categories!</p>
                <Link to="/" className="bg-primary text-white px-8 py-3 rounded-md font-bold hover:bg-primaryHover transition-colors">
                    Back to Home
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background font-sans pb-20 selection:bg-primary/30">
            {/* Dynamic Hero Section */}
            <div className="w-full relative py-24 px-6 overflow-hidden flex justify-center text-white" style={{ backgroundColor: service.color }}>
                {/* Animated Background Graphics */}
                <div className="absolute inset-0 opacity-20 pointer-events-none overflow-hidden">
                    <div className="absolute -top-24 -left-24 w-96 h-96 bg-white/20 rounded-full blur-[100px] animate-pulse"></div>
                    <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-black/20 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
                </div>

                <div className="max-w-[1200px] w-full z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="text-left">
                        <Link to="/" className="inline-flex items-center text-white/70 hover:text-white mb-8 transition-all font-medium group text-sm uppercase tracking-widest">
                            <span className="mr-3 transition-transform group-hover:-translate-x-1">←</span> Back to Explore
                        </Link>
                        <h1 className="text-6xl lg:text-7xl font-normal mb-8 tracking-tighter leading-[1.1]">
                            {service.title.split(' ').map((word, i) => (
                                <span key={i} className="block">{word}</span>
                            ))}
                        </h1>
                        <p className="text-xl lg:text-3xl font-light mb-10 text-white/80 leading-relaxed max-w-lg">
                            {service.tagline}
                        </p>
                        <div className="flex flex-wrap gap-4 pt-4">
                            <Link to="/register?role=client" className="bg-white text-textDark px-8 py-4 rounded-full font-bold hover:shadow-xl hover:-translate-y-1 transition-all">
                                Hire a Expert
                            </Link>
                            <Link to="/register?role=freelancer" className="bg-textDark/20 backdrop-blur-md border border-white/30 text-white px-8 py-4 rounded-full font-bold hover:bg-white/10 transition-all">
                                Offer this Service
                            </Link>
                        </div>
                    </div>
                    <div className="hidden lg:block relative">
                        <div className="absolute -inset-10 bg-white/5 rounded-full blur-[120px] animate-pulse"></div>
                        <div className="relative aspect-[4/3] rounded-[32px] overflow-hidden shadow-[0_40px_100px_rgba(0,0,0,0.3)] border border-white/20 transform hover:scale-[1.02] transition-transform duration-700 ease-out animate-bounce-slow">
                            <img src={service.image} alt={service.title} className="w-full h-full object-cover" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
                        </div>
                        {/* Creative badge */}
                        <div className="absolute -bottom-6 -left-6 bg-white text-textDark p-6 rounded-2xl shadow-2xl z-30 animate-float">
                            <div className="text-primary font-bold text-sm mb-1 uppercase tracking-tighter">Verified Experts</div>
                            <div className="text-2xl font-medium leading-none text-[#222325]">Top 1% Talent</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-[1200px] mx-auto -mt-16 px-6 z-20 relative">
                <div className="bg-white rounded-[40px] shadow-[0_40px_80px_rgba(0,0,0,0.08)] p-10 lg:p-20 mb-16 border border-[#f5f5f5]">
                    <div className="max-w-5xl mx-auto">
                        <div className="flex items-center gap-4 mb-8">
                            <div className="h-1 w-12 bg-primary rounded-full"></div>
                            <span className="font-bold uppercase tracking-widest text-primary text-sm">Overview</span>
                        </div>
                        <h2 className="text-4xl lg:text-5xl font-medium mb-10 text-textDark tracking-tight text-[#222325]">Crafted with Excellence</h2>
                        <p className="text-xl lg:text-2xl text-[#404145]/80 leading-relaxed mb-16 font-light">
                            {service.description}
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-4">
                            {/* Client Side */}
                            <div className="space-y-8 group/card p-8 rounded-3xl hover:bg-primary/5 transition-all duration-500">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-[24px] bg-primary/10 text-primary text-3xl mb-2 shadow-inner">
                                    🏢
                                </div>
                                <h3 className="text-3xl font-bold text-textDark font-display tracking-tight">For Clients</h3>
                                <p className="text-[#686868] font-medium leading-relaxed text-lg">Scale your vision by hiring professional experts in {service.title}.</p>
                                <ul className="space-y-4">
                                    {service.clientBenefits.map((benefit, i) => (
                                        <li key={i} className="flex items-start text-[#404145]">
                                            <span className="text-primary mr-3 text-lg font-bold">✓</span>
                                            <span className="font-medium text-sm lg:text-base">{benefit}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Freelancer Side */}
                            <div className="space-y-8 group/card p-8 rounded-3xl hover:bg-[#FF7A00]/5 transition-all duration-500">
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-[24px] bg-[#FF7A00]/10 text-[#FF7A00] text-3xl mb-2 shadow-inner">
                                    🚀
                                </div>
                                <h3 className="text-3xl font-bold text-textDark font-display tracking-tight">For Freelancers</h3>
                                <p className="text-[#686868] font-medium leading-relaxed text-lg">Start earning today by offering your {service.title} skills to global clients.</p>
                                <ul className="space-y-4">
                                    {service.freelancerOpportunities.map((opp, i) => (
                                        <li key={i} className="flex items-start text-[#404145]">
                                            <span className="text-[#FF7A00] mr-3 text-lg font-bold">★</span>
                                            <span className="font-medium text-sm lg:text-base">{opp}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Creative CTA Section */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 bg-[#1a1b1e] rounded-[24px] overflow-hidden relative group p-10 flex flex-col justify-center text-white min-h-[300px]">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-[80px] -mr-32 -mt-32"></div>
                        <h2 className="text-4xl font-black mb-6 tracking-tight leading-tight">Ready to start your <br /><span className="text-primary">{service.title}</span> journey?</h2>
                        <p className="text-white/60 mb-8 max-w-md text-lg">Join 100,000+ businesses and creative experts collaborating every day on WorkBridge.</p>
                        <div className="flex gap-4">
                            <Link to="/register" className="bg-primary hover:bg-primaryHover text-white px-8 py-4 rounded-xl font-bold transition-all shadow-lg hover:shadow-primary/50">
                                Get Started Now
                            </Link>
                        </div>
                    </div>
                    <div className="bg-white rounded-[24px] border border-[#e4e5e7] p-8 flex flex-col items-center justify-center text-center">
                        <div className="text-5xl mb-6">🤝</div>
                        <h3 className="text-xl font-bold text-textDark mb-4">Questions about this category?</h3>
                        <p className="text-[#666] text-sm mb-6">Our community support team is here to help you navigate the marketplace.</p>
                        <Link to="/" className="text-primary font-bold hover:underline">Contact Support</Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ServiceDetail;
