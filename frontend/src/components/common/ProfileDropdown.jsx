import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout, reset, switchRoleAction } from '../../features/auth/authSlice';
import { toast } from 'react-toastify';
import {
    User, Settings, CreditCard, HelpCircle, LogOut,
    Zap, Briefcase, FileText, Users, Globe, ExternalLink, Shield,
    LayoutDashboard, PlusCircle, Send
} from 'lucide-react';

const ProfileDropdown = () => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const onLogout = () => {
        dispatch(logout());
        dispatch(reset());
        navigate('/');
    };

    const handleSwitchRole = async () => {
        const result = await dispatch(switchRoleAction());
        if (!result.error) {
            setIsOpen(false);
            const newRole = result.payload.role;
            if (newRole === 'ROLE_CLIENT') {
                navigate('/client/dashboard');
                toast.success('Switched to Client Dashboard');
            } else {
                navigate('/freelancer/dashboard');
                toast.success('Switched to Freelancer Dashboard');
            }
        } else {
            toast.error('Failed to switch role');
        }
    };

    if (!user) return null;

    const isClient = user.role === 'ROLE_CLIENT';
    const isAdmin = user.role === 'ROLE_ADMIN';

    return (
        <div className="relative" ref={dropdownRef}>
            {/* Avatar Trigger */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative group transition-transform active:scale-95 outline-none"
            >
                <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-white font-bold border-2 border-transparent group-hover:border-primary/20 shadow-sm overflow-hidden">
                    {user.avatar || user.profilePictureUrl ? (
                        <img src={user.avatar || user.profilePictureUrl} alt={user.firstName} className="w-full h-full object-cover" />
                    ) : (
                        <span className="text-sm">{user.firstName?.charAt(0) || 'U'}</span>
                    )}
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></div>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute right-0 mt-3 w-72 bg-white rounded-2xl shadow-[0_15px_50px_rgba(0,0,0,0.15)] border border-border/80 overflow-hidden z-[100] animate-in fade-in zoom-in-95 duration-200">
                    {/* User Header */}
                    <div className="px-6 py-5 border-b border-border/50 bg-slate-50/50">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold border border-primary/20">
                                {user.firstName?.charAt(0)}
                            </div>
                            <div className="flex-grow min-w-0">
                                <h4 className="font-bold text-textDark truncate leading-tight text-sm">{user.firstName} {user.lastName}</h4>
                                <p className="text-[10px] text-[#62646a] font-black uppercase tracking-widest mt-0.5">
                                    {isAdmin ? 'Administrator' : (isClient ? 'Client' : 'Freelancer')}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="p-2">
                        {/* Primary Actions */}
                        <div className="space-y-0.5 mb-2">
                            {isAdmin && (
                                <DropdownItem to="/admin/dashboard" icon={Shield} color="text-indigo-600">Admin Dashboard</DropdownItem>
                            )}
                            {isClient ? (
                                <>
                                    <DropdownItem to="/client/dashboard" icon={LayoutDashboard}>Dashboard</DropdownItem>
                                    <DropdownItem to="/client/contracts" icon={Briefcase}>My Projects</DropdownItem>
                                    <DropdownItem to="/client/post-job" icon={PlusCircle}>Post a job</DropdownItem>
                                </>
                            ) : (
                                !isAdmin && (
                                    <>
                                        <DropdownItem to="/freelancer/dashboard" icon={LayoutDashboard}>Dashboard</DropdownItem>
                                        <DropdownItem to="/freelancer/contracts" icon={Briefcase}>My Projects</DropdownItem>
                                        <DropdownItem to="/freelancer/proposals" icon={Send}>My proposals</DropdownItem>
                                    </>
                                )
                            )}
                        </div>

                        <div className="h-px bg-border/40 mx-2 mb-2"></div>

                        {/* Secondary Actions */}
                        <div className="space-y-0.5 mb-2">
                            <DropdownItem to="/account/settings" icon={Settings}>Account settings</DropdownItem>
                            <DropdownItem to="#" icon={CreditCard}>Billing and payments</DropdownItem>
                        </div>

                        <div className="h-px bg-border/40 mx-2 mb-2"></div>

                        {/* Switch Role Button */}
                        <div className="px-2 pb-2">
                            <button
                                onClick={handleSwitchRole}
                                className="w-full flex items-center justify-between px-4 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl transition-all group"
                            >
                                <div className="flex items-center gap-3">
                                    <Users size={16} className="group-hover:rotate-12 transition-transform" />
                                    <span className="text-sm font-black">Switch to {isClient ? 'Freelancer' : 'Client'}</span>
                                </div>
                                <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm">
                                    <Zap size={10} className="text-indigo-600 fill-indigo-600" />
                                </div>
                            </button>
                        </div>

                        {/* Exclusive/Pro */}
                        <div className="px-4 py-2.5 flex items-center justify-between group cursor-pointer hover:bg-slate-50 rounded-lg transition-colors">
                            <div className="flex items-center gap-3">
                                <Zap size={16} className="text-primary" />
                                <span className="text-sm font-bold text-textDark">Exclusive features</span>
                            </div>
                            <span className="bg-textDark text-white text-[9px] font-black px-1.5 py-0.5 rounded-sm uppercase tracking-tighter">WorkBridge Pro</span>
                        </div>

                        <div className="h-px bg-border/40 mx-2 my-2"></div>

                        {/* Utility */}
                        <div className="space-y-0.5 mb-2">
                            <DropdownItem to="#" icon={HelpCircle}>Help & support</DropdownItem>
                        </div>

                        <div className="h-px bg-border/40 mx-2 mb-2"></div>

                        {/* Sign Out */}
                        <button
                            onClick={onLogout}
                            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-slate-500 hover:text-danger hover:bg-danger/5 rounded-lg transition-all"
                        >
                            <LogOut size={16} />
                            <span>Sign out</span>
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

const DropdownItem = ({ to, icon: Icon, children, color = "text-slate-500" }) => (
    <Link
        to={to}
        className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-bold transition-all hover:bg-slate-50 group`}
    >
        <Icon size={16} className={`${color} group-hover:scale-110 transition-transform`} />
        <span className="text-textMain group-hover:text-textDark">{children}</span>
    </Link>
);

export default ProfileDropdown;
