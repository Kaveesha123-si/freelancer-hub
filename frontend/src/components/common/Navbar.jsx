import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { login, logout, reset } from '../../features/auth/authSlice';
import { openAuthModal } from '../../features/ui/uiSlice';
import ProfileDropdown from './ProfileDropdown';
import NotificationBell from '../NotificationBell';
import { ChevronDown, Globe, DollarSign, Menu, User } from 'lucide-react';
import { toast } from 'react-toastify';

const NavItem = ({ title, children, hasChevron = true, icon: Icon }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div
            className="relative group py-2"
            onMouseEnter={() => setIsOpen(true)}
            onMouseLeave={() => setIsOpen(false)}
        >
            <button className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer outline-none">
                {Icon && <Icon size={16} className="text-textMuted group-hover:text-primary transition-colors" />}
                <span>{title}</span>
                {hasChevron && <ChevronDown size={14} className={`transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />}
            </button>

            {isOpen && children && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl shadow-[0_10px_40px_rgba(0,0,0,0.12)] border border-[#f0f0f0] p-2 z-[100] animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="flex flex-col gap-1">
                        {children}
                    </div>
                </div>
            )}
        </div>
    );
};

const DropdownLink = ({ to, children }) => (
    <Link
        to={to}
        className="px-4 py-2.5 rounded-lg hover:bg-primary/5 hover:text-primary transition-all text-sm font-medium"
    >
        {children}
    </Link>
);

const Navbar = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    const location = useLocation();

    const isAuthPage = location.pathname === '/login' || location.pathname === '/register' || location.pathname === '/role-selection';
    const isDashboardPage = location.pathname.startsWith('/client') || location.pathname.startsWith('/freelancer');

    const onLogout = () => {
        dispatch(logout());
        dispatch(reset());
        navigate('/');
    };

    const handleAdminQuickLogin = async () => {
        try {
            // First logout any existing user for a clean state
            if (user) {
                dispatch(logout());
                dispatch(reset());
            }

            const resultAction = await dispatch(login({
                username: 'admin@example.com',
                password: 'admin123'
            }));

            if (login.fulfilled.match(resultAction)) {
                const adminUser = resultAction.payload;
                console.log('Admin login successful:', adminUser);

                if (adminUser.role === 'ROLE_ADMIN') {
                    toast.success('Administrator Access Granted');
                    // Slight delay to ensure state is updated
                    setTimeout(() => {
                        navigate('/admin/dashboard');
                    }, 100);
                } else {
                    toast.error(`Logged in as ${adminUser.role}, not Admin.`);
                }
            } else {
                const errorMsg = resultAction.payload || 'Unknown error';
                console.error('Admin login failed:', errorMsg);
                toast.error(`Admin Login Failed: ${errorMsg}`);
            }
        } catch (error) {
            console.error('Admin quick login exception:', error);
            toast.error(`System Error: ${error.message}`);
        }
    };

    return (
        <nav className="bg-white sticky top-0 z-50 px-6 py-2 flex justify-between items-center border-b border-[#e4e5e7]">
            <div className="flex items-center gap-6">
                <Link to="/" className="text-3xl font-bold tracking-tighter text-textDark">
                    workbridge<span className="text-textDark text-4xl leading-[0]">.</span>
                </Link>
            </div>

            <div className="flex items-center gap-8 font-semibold text-textMain text-[15px]">
                <div className="hidden lg:flex items-center gap-8">
                    <NavItem title="WorkBridge Pro">
                        <DropdownLink to="/pro/about">About WorkBridge Pro</DropdownLink>
                        <DropdownLink to="/pro/talent">Find Top Talent</DropdownLink>
                        <DropdownLink to="/pro/projects">Pro Project Management</DropdownLink>
                    </NavItem>

                    <NavItem title="Explore">
                        <div className="grid grid-cols-2 w-[480px] p-2 gap-x-2">
                            <DropdownLink to="/categories/graphics-design">Graphics & Design</DropdownLink>
                            <DropdownLink to="/categories/programming-tech">Programming & Tech</DropdownLink>
                            <DropdownLink to="/categories/digital-marketing">Digital Marketing</DropdownLink>
                            <DropdownLink to="/categories/video-animation">Video & Animation</DropdownLink>
                            <DropdownLink to="/categories/writing-translation">Writing & Translation</DropdownLink>
                            <DropdownLink to="/categories/music-audio">Music & Audio</DropdownLink>
                            <DropdownLink to="/categories/business">Business</DropdownLink>
                            <DropdownLink to="/categories/data">Data</DropdownLink>
                            <DropdownLink to="/categories/photography">Photography</DropdownLink>
                            <DropdownLink to="/categories/ai-services">AI Services</DropdownLink>
                            <DropdownLink to="/categories/lifestyle">Lifestyle</DropdownLink>
                            <DropdownLink to="/categories/consulting">Consulting</DropdownLink>
                        </div>
                    </NavItem>

                    <NavItem title="English" icon={Globe}>
                        <DropdownLink to="#">English</DropdownLink>
                        <DropdownLink to="#">Español</DropdownLink>
                        <DropdownLink to="#">Français</DropdownLink>
                        <DropdownLink to="#">සිංහල</DropdownLink>
                    </NavItem>

                    <NavItem title="US$" icon={DollarSign}>
                        <DropdownLink to="#">USD - $</DropdownLink>
                        <DropdownLink to="#">EUR - €</DropdownLink>
                        <DropdownLink to="#">LKR - Rs</DropdownLink>
                    </NavItem>
                </div>

                <Link to="/register" className="hidden xl:block hover:text-primary transition-colors cursor-pointer">Become a Seller</Link>

                <button
                    onClick={handleAdminQuickLogin}
                    className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-all text-gray-600 flex items-center justify-center border border-gray-200 group"
                    title="Quick Admin Login"
                >
                    <User size={20} className="group-hover:scale-110 transition-transform" />
                </button>

                {user ? (
                    <div className="flex items-center gap-5 ml-4">
                        {user.role !== 'ROLE_ADMIN' && <NotificationBell />}
                        <ProfileDropdown />
                    </div>
                ) : (
                    <div className="flex items-center gap-6 ml-2">
                        <button
                            onClick={() => dispatch(openAuthModal('login'))}
                            className="hover:text-primary transition-colors font-bold"
                        >
                            Sign in
                        </button>
                        <button
                            onClick={() => dispatch(openAuthModal('register'))}
                            className="px-6 py-2 border-2 border-primary text-primary rounded-full hover:bg-primary hover:text-white transition-all font-bold"
                        >
                            Join
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
