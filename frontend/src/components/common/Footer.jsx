const Footer = () => {
    return (
        <footer className="bg-white border-t border-[#e4e5e7] pt-16 pb-8 text-[#7a7d85] font-sans">
            <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
                <div className="grid grid-cols-2 md:grid-cols-5 gap-8 mb-12">
                    <div>
                        <h4 className="font-bold text-textDark mb-4">Categories</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:underline">Graphics & Design</a></li>
                            <li><a href="#" className="hover:underline">Digital Marketing</a></li>
                            <li><a href="#" className="hover:underline">Writing & Translation</a></li>
                            <li><a href="#" className="hover:underline">Video & Animation</a></li>
                            <li><a href="#" className="hover:underline">Music & Audio</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-textDark mb-4">About</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:underline">Careers</a></li>
                            <li><a href="#" className="hover:underline">Press & News</a></li>
                            <li><a href="#" className="hover:underline">Partnerships</a></li>
                            <li><a href="#" className="hover:underline">Privacy Policy</a></li>
                            <li><a href="#" className="hover:underline">Terms of Service</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-textDark mb-4">Support</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:underline">Help & Support</a></li>
                            <li><a href="#" className="hover:underline">Trust & Safety</a></li>
                            <li><a href="#" className="hover:underline">Selling on WorkBridge</a></li>
                            <li><a href="#" className="hover:underline">Buying on WorkBridge</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-textDark mb-4">Community</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:underline">Customer Success Stories</a></li>
                            <li><a href="#" className="hover:underline">Community Hub</a></li>
                            <li><a href="#" className="hover:underline">Forum</a></li>
                            <li><a href="#" className="hover:underline">Events</a></li>
                            <li><a href="#" className="hover:underline">Blog</a></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-textDark mb-4">Business Solutions</h4>
                        <ul className="space-y-3 text-sm">
                            <li><a href="#" className="hover:underline">About Business Solutions</a></li>
                            <li><a href="#" className="hover:underline">WorkBridge Pro</a></li>
                            <li><a href="#" className="hover:underline">WorkBridge Certified</a></li>
                            <li><a href="#" className="hover:underline">WorkBridge Enterprise</a></li>
                        </ul>
                    </div>
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-[#e4e5e7]">
                    <div className="flex items-center gap-6 mb-4 md:mb-0">
                        <span className="text-2xl font-bold tracking-tighter text-[#7a7d85] capitalize">
                            workbridge<span className="text-[#b5b6ba]">.</span>
                        </span>
                        <span className="text-sm">© WorkBridge International Ltd. 2026</span>
                    </div>
                    <div className="flex items-center gap-6">
                        {/* Social Icons Mockup */}
                        <div className="flex gap-4">
                            <div className="w-8 h-8 rounded-full bg-[#f5f5f5] flex items-center justify-center cursor-pointer hover:bg-[#e4e5e7] transition-colors">in</div>
                            <div className="w-8 h-8 rounded-full bg-[#f5f5f5] flex items-center justify-center cursor-pointer hover:bg-[#e4e5e7] transition-colors">fb</div>
                            <div className="w-8 h-8 rounded-full bg-[#f5f5f5] flex items-center justify-center cursor-pointer hover:bg-[#e4e5e7] transition-colors">tw</div>
                            <div className="w-8 h-8 rounded-full bg-[#f5f5f5] flex items-center justify-center cursor-pointer hover:bg-[#e4e5e7] transition-colors">ig</div>
                        </div>
                        <div className="flex items-center gap-4 text-sm font-semibold text-[#7a7d85]">
                            <span className="cursor-pointer hover:text-textDark flex items-center gap-1">🌐 English</span>
                            <span className="cursor-pointer hover:text-textDark">US$ USD</span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
