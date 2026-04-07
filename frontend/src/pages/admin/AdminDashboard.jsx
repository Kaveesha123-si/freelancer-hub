import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getAllFreelancers, getAllClients, deleteUser, reset } from '../../features/admin/adminSlice';
import {
    Users, UserCheck, ShieldAlert, Trash2, Eye,
    Search, Filter, MoreVertical, CheckCircle,
    XCircle, User as UserIcon, Calendar, Mail,
    Shield, Briefcase, Activity, Zap, Star, Sparkles
} from 'lucide-react';
import { toast } from 'react-toastify';


const AdminDashboard = () => {
    const dispatch = useDispatch();
    const { freelancers, clients, isLoading, isError, message } = useSelector((state) => state.admin);
    const [activeTab, setActiveTab] = useState('freelancers');
    const [selectedUser, setSelectedUser] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        dispatch(getAllFreelancers());
        dispatch(getAllClients());

        return () => {
            dispatch(reset());
        };
    }, [dispatch]);


    useEffect(() => {
        if (isError) {
            toast.error(message);
        }
    }, [isError, message]);

    const handleDeleteUser = (id) => {
        if (window.confirm('Are you sure you want to permanently delete this account? This will remove all associated profile data.')) {
            dispatch(deleteUser(id));
            toast.success('User account deleted successfully');
        }
    };

    const handleViewUser = (user) => {
        setSelectedUser(user);
        setIsModalOpen(true);
    };

    const usersToDisplay = activeTab === 'freelancers' ? freelancers : clients;
    const filteredUsers = usersToDisplay.filter(u =>
        u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderTable = (users, type) => (
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border/40">
                    <thead className="bg-slate-50/50">
                        <tr>
                            <th className="px-8 py-4 text-left text-[11px] font-black text-[#62646a] uppercase tracking-widest">User Profile</th>
                            {type !== 'freelancers' && (
                                <>
                                    <th className="px-8 py-4 text-left text-[11px] font-black text-[#62646a] uppercase tracking-widest">Company & Industry</th>
                                    <th className="px-8 py-4 text-left text-[11px] font-black text-[#62646a] uppercase tracking-widest">Location / Contact</th>
                                </>
                            )}
                            <th className="px-8 py-4 text-left text-[11px] font-black text-[#62646a] uppercase tracking-widest">Account Status</th>
                            <th className="px-8 py-4 text-right text-[11px] font-black text-[#62646a] uppercase tracking-widest">Management</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-border/30">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-slate-50/80 transition-colors group">
                                <td className="px-8 py-5 whitespace-nowrap">
                                    <div className="flex items-center gap-4">
                                        <div className="h-11 w-11 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary overflow-hidden shadow-sm">
                                            {user.profilePictureUrl ? (
                                                <img className="h-full w-full object-cover" src={user.profilePictureUrl} alt="" />
                                            ) : (
                                                <UserIcon size={20} />
                                            )}
                                        </div>
                                        <div
                                            className="cursor-pointer hover:opacity-80 transition-opacity"
                                            onClick={() => handleViewUser(user)}
                                        >
                                            <div className="text-sm font-black text-textDark leading-tight">{user.firstName} {user.lastName}</div>
                                            <div className="text-[11px] text-textMuted font-bold uppercase tracking-wider mt-0.5">{user.role?.replace('ROLE_', '')}</div>
                                            {/* Rating hidden as requested */}
                                        </div>
                                    </div>
                                </td>
                                {type !== 'freelancers' && (
                                    <>
                                        <td className="px-8 py-5 whitespace-nowrap">
                                            <div className="flex flex-col">
                                                <div className="text-sm font-bold text-textDark">{user.companyName || 'Personal Client'}</div>
                                                <div className="text-[10px] text-textMuted font-bold uppercase">{user.industry || 'General'}</div>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col gap-1">
                                                <span className="text-[11px] font-bold text-textMain">{user.email}</span>
                                                <span className="text-[10px] text-textMuted">{new Date(user.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </td>
                                    </>
                                )}
                                <td className="px-8 py-5 whitespace-nowrap">
                                    <div className="flex flex-col gap-2">
                                        <div className="text-[10px] text-textMuted font-black uppercase tracking-widest">
                                            {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                        </div>
                                        <span className={`px-2.5 py-1 inline-flex items-center gap-1.5 text-[9px] font-black uppercase tracking-widest rounded-full border w-fit ${user.isActive ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                                            <div className={`w-1 h-1 rounded-full ${user.isActive ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                                            {user.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-8 py-5 whitespace-nowrap text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <button
                                            onClick={() => handleViewUser(user)}
                                            className="p-2 text-textMuted hover:text-primary hover:bg-primary/5 rounded-lg transition-all"
                                            title="View Details"
                                        >
                                            <Eye size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDeleteUser(user.id)}
                                            className="p-2 text-textMuted hover:text-danger hover:bg-danger/5 rounded-lg transition-all"
                                            title="Delete User"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {users.length === 0 && (
                            <tr>
                                <td colSpan={type === 'freelancers' ? 3 : 5} className="px-8 py-16 text-center">
                                    <div className="flex flex-col items-center gap-3">
                                        <div className="w-16 h-16 rounded-full bg-slate-50 flex items-center justify-center text-slate-300">
                                            <Users size={32} />
                                        </div>
                                        <p className="text-textMuted font-bold">No {type} accounts found in the system.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div >
    );

    return (
        <div className="w-full bg-[#fbfbfb] min-h-screen pb-24 font-sans text-[#222325]">
            {/* Premium Sticky Header */}
            <div className="bg-white border-b border-border/50 pt-10 pb-8 sticky top-0 z-30 shadow-[0_2px_15px_rgba(0,0,0,0.02)]">
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="px-2.5 py-1 bg-textDark text-white text-[10px] font-black uppercase tracking-[0.2em] rounded">Admin Panel</span>
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
                            <span className="text-[11px] font-black text-emerald-600 uppercase tracking-widest leading-none">System Live</span>
                        </div>
                        <h1 className="text-4xl lg:text-5xl font-black text-textDark tracking-tight mb-2">
                            Platform <span className="text-primary">Overview</span>
                        </h1>
                        <p className="text-[#62646a] text-lg font-medium max-w-2xl leading-relaxed">
                            Monitor performance, manage user accounts, and maintain platform integrity.
                        </p>
                    </div>

                    <div className="flex items-center gap-3 w-full md:w-auto">
                        <div className="relative flex-grow md:w-80">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <input
                                type="text"
                                placeholder="Search by name or email..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-slate-50 border border-border/80 rounded-xl py-3.5 pl-12 pr-4 font-bold text-textDark focus:ring-4 focus:ring-primary/5 focus:border-primary outline-none transition-all"
                            />
                        </div>
                        <button className="p-3.5 bg-white border border-border/80 rounded-xl text-textDark hover:bg-slate-50 transition-all shadow-sm">
                            <Filter size={20} />
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-[1400px] mx-auto px-6 lg:px-12 mt-12">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {[
                        { label: 'Total Users', value: freelancers.length + clients.length, icon: <Users size={22} />, color: 'primary', trend: '+12% this month' },
                        { label: 'Freelancers', value: freelancers.length, icon: <Briefcase size={22} />, color: 'emerald', trend: '85% active' },
                        { label: 'Clients', value: clients.length, icon: <UserCheck size={22} />, color: 'blue', trend: '24 new this week' },
                        { label: 'Platform Activity', value: 'High', icon: <Activity size={22} />, color: 'amber', trend: '1.2s avg latency' }
                    ].map((stat, i) => (
                        <div key={i} className="bg-white p-7 rounded-2xl border border-border/60 shadow-sm hover:shadow-md transition-all group">
                            <div className={`w-12 h-12 rounded-xl bg-${stat.color}-50 text-${stat.color}-600 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform`}>
                                {stat.icon}
                            </div>
                            <div>
                                <p className="text-[11px] font-black text-[#62646a] uppercase tracking-widest mb-1">{stat.label}</p>
                                <div className="flex items-baseline gap-3">
                                    <h3 className="text-3xl font-black text-textDark tracking-tight">{stat.value}</h3>
                                    <span className={`text-[10px] font-bold text-${stat.color}-600 bg-${stat.color}-50 px-2 py-0.5 rounded`}>{stat.trend}</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="flex items-center gap-2 mb-8 bg-slate-100/50 p-1 rounded-xl w-fit border border-border/40">
                    <button
                        onClick={() => setActiveTab('freelancers')}
                        className={`px-8 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'freelancers' ? 'bg-white text-primary shadow-sm' : 'text-textMuted hover:text-textDark'}`}
                    >
                        Freelancers
                    </button>
                    <button
                        onClick={() => setActiveTab('clients')}
                        className={`px-8 py-2.5 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'clients' ? 'bg-white text-primary shadow-sm' : 'text-textMuted hover:text-textDark'}`}
                    >
                        Clients
                    </button>
                </div>

                {isLoading ? (
                    <div className="bg-white p-24 rounded-2xl border border-border/60 shadow-sm text-center">
                        <div className="animate-spin w-10 h-10 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                        <p className="text-textMuted font-bold text-lg">Synchronizing real-time data...</p>
                    </div>
                ) : (
                    renderTable(filteredUsers, activeTab)
                )}
            </div>

            {/* User Detail Modal */}
            {isModalOpen && selectedUser && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div className="fixed inset-0 bg-textDark/60 backdrop-blur-sm transition-opacity" onClick={() => setIsModalOpen(false)}></div>
                    <div className="relative bg-white rounded-3xl w-full max-w-xl overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
                        <div className="relative h-32 bg-gradient-to-r from-primary to-emerald-600">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 text-white rounded-full transition-all"
                            >
                                <XCircle size={20} />
                            </button>
                        </div>

                        <div className="px-8 pb-8">
                            <div className="relative -mt-12 mb-6">
                                <div className="h-24 w-24 rounded-2xl bg-white p-1 shadow-lg">
                                    <div className="h-full w-full rounded-xl bg-slate-50 border border-border/40 flex items-center justify-center text-primary overflow-hidden">
                                        {selectedUser.profilePictureUrl ? (
                                            <img className="h-full w-full object-cover" src={selectedUser.profilePictureUrl} alt="" />
                                        ) : (
                                            <UserIcon size={40} />
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="mb-8">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-2xl font-black text-textDark tracking-tight">
                                        {selectedUser.firstName} {selectedUser.lastName}
                                    </h3>
                                    <span className="px-2.5 py-0.5 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/20">
                                        {selectedUser.role?.replace('ROLE_', '')}
                                    </span>
                                </div>
                                <p className="text-textMuted font-medium italic">User Identity: {selectedUser.id}</p>
                            </div>

                            <div className="grid grid-cols-2 gap-4 mb-6">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-border/40 text-center">
                                    <div className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-1 flex items-center justify-center gap-2">
                                        <Mail size={12} /> Email Address
                                    </div>
                                    <div className="text-sm font-bold text-textDark truncate">{selectedUser.email}</div>
                                </div>
                                <div className="p-4 rounded-2xl bg-slate-50 border border-border/40 text-center">
                                    <div className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Calendar size={12} /> Member Since
                                    </div>
                                    <div className="text-sm font-bold text-textDark">
                                        {new Date(selectedUser.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
                                    </div>
                                </div>
                            </div>


                            <div className="grid grid-cols-2 gap-4 mb-10">
                                <div className="p-4 rounded-2xl bg-slate-50 border border-border/40">
                                    <div className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Shield size={12} /> Account Status
                                    </div>
                                    <div className={`text-sm font-black uppercase tracking-widest ${selectedUser.isActive ? 'text-emerald-600' : 'text-rose-600'}`}>
                                        {selectedUser.isActive ? 'Active & Verified' : 'Deactivated'}
                                    </div>
                                </div>
                                <div className="p-4 rounded-2xl bg-slate-50 border border-border/40">
                                    <div className="text-[10px] font-black text-textMuted uppercase tracking-widest mb-1 flex items-center gap-2">
                                        <Activity size={12} /> Platform Sync
                                    </div>
                                    <div className="text-sm font-bold text-textDark">Standard Latency</div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 bg-slate-100 hover:bg-slate-200 text-textDark font-black text-sm py-4 rounded-2xl transition-all"
                                >
                                    Close Preview
                                </button>
                                <button
                                    onClick={() => {
                                        handleDeleteUser(selectedUser.id);
                                        setIsModalOpen(false);
                                    }}
                                    className="flex-1 bg-danger text-white font-black text-sm py-4 rounded-2xl hover:bg-red-700 transition-all shadow-lg shadow-danger/20"
                                >
                                    Terminate Access
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
