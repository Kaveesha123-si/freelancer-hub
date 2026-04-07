import { useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    User, Lock, Bell, Trash2, ChevronRight,
    Save, Eye, EyeOff, Mail, AtSign, ShieldAlert,
    Users, ExternalLink, Gift, Award, CheckCircle, Camera
} from 'lucide-react';
import { updateProfile, deleteAccountAction, reset } from '../../features/auth/authSlice';
import { toast } from 'react-toastify';

const AccountSettings = () => {
    console.log("Account Settings Page Loaded with react-toastify");
    const { user, isLoading, isError, message } = useSelector(state => state.auth);
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [activeTab, setActiveTab] = useState('general');
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    // Avatar handlers
    const handleAvatarClick = () => {
        fileInputRef.current?.click();
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validation
        if (file.size > 2 * 1024 * 1024) {
            return toast.error('File size must be less than 2MB');
        }

        const reader = new FileReader();
        reader.onloadend = async () => {
            const base64String = reader.result;
            const result = await dispatch(updateProfile({ type: 'avatar', data: base64String }));
            if (!result.error) {
                toast.success('Profile picture updated!');
            } else {
                toast.error('Failed to update profile picture');
            }
        };
        reader.readAsDataURL(file);
    };

    // Form States
    const [username, setUsername] = useState(user?.username || '');
    const [email, setEmail] = useState(user?.email || '');
    const [passwords, setPasswords] = useState({ current: '', new: '', confirm: '' });
    const [showPasswords, setShowPasswords] = useState(false);

    const [notifications, setNotifications] = useState(user?.notificationSettings || {
        emailNotifications: true,
        desktopNotifications: true,
        projectUpdates: true,
        directMessages: true
    });

    const handleUpdateUsername = async (e) => {
        e.preventDefault();
        const result = await dispatch(updateProfile({ type: 'username', data: username }));
        if (!result.error) toast.success('Username updated successfully');
    };

    const handleUpdateEmail = async (e) => {
        e.preventDefault();
        const result = await dispatch(updateProfile({ type: 'email', data: email }));
        if (!result.error) toast.success('Verification email sent to new address');
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (passwords.new !== passwords.confirm) return toast.error('Passwords do not match');
        const result = await dispatch(updateProfile({
            type: 'password',
            data: { currentPassword: passwords.current, newPassword: passwords.new }
        }));
        if (!result.error) {
            toast.success('Password updated successfully');
            setPasswords({ current: '', new: '', confirm: '' });
        }
    };

    const handleToggleNotification = async (key) => {
        const newSettings = { ...notifications, [key]: !notifications[key] };
        setNotifications(newSettings);
        dispatch(updateProfile({ type: 'notifications', data: newSettings }));
    };

    const handleDeleteAccount = async () => {
        const result = await dispatch(deleteAccountAction());
        if (!result.error) {
            toast.success('Account deleted successfully');
            navigate('/');
        }
    };

    const tabs = [
        { id: 'general', label: 'Profile', icon: User },
        { id: 'security', label: 'Security', icon: Lock },
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'referral', label: 'Refer a Friend', icon: Users },
        { id: 'seller', label: 'Become a Seller', icon: ExternalLink },
        { id: 'danger', label: 'Danger Zone', icon: ShieldAlert },
    ];

    return (
        <div className="max-w-[1000px] mx-auto py-12 px-6">
            <header className="mb-10">
                <h1 className="text-3xl font-black text-textDark tracking-tight mb-2">Account Settings</h1>
                <p className="text-textMuted">Manage your personal information, security preferences, and notifications.</p>
            </header>

            <div className="flex flex-col lg:flex-row gap-10">
                {/* Sidebar Nav */}
                <aside className="w-full lg:w-64 flex-shrink-0">
                    <nav className="space-y-1">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all font-bold text-sm ${activeTab === tab.id
                                    ? 'bg-primary/10 text-primary border border-primary/20 shadow-sm'
                                    : 'text-slate-500 hover:bg-slate-50 hover:text-textDark'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <tab.icon size={18} />
                                    <span>{tab.label}</span>
                                </div>
                                <ChevronRight size={14} className={activeTab === tab.id ? 'opacity-100' : 'opacity-0'} />
                            </button>
                        ))}
                    </nav>
                </aside>

                {/* Content Area */}
                <main className="flex-grow bg-white rounded-3xl border border-border/60 shadow-sm p-8 lg:p-10 min-h-[500px]">
                    {activeTab === 'referral' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h2 className="text-xl font-black text-textDark mb-2">Refer a Friend</h2>
                            <p className="text-textMuted mb-8 font-medium">Invite colleagues and friends to WorkBridge and earn rewards for every successful signup.</p>

                            <div className="bg-gradient-to-br from-primary/10 to-emerald-500/5 rounded-3xl p-8 border border-primary/20 relative overflow-hidden mb-10">
                                <div className="absolute top-0 right-0 p-8 opacity-10">
                                    <Gift size={120} />
                                </div>
                                <div className="relative z-10">
                                    <h3 className="text-lg font-black text-textDark mb-2">Your Referral Link</h3>
                                    <p className="text-sm text-[#62646a] mb-6 font-bold">Share this link to start earning credits once they complete their first project.</p>

                                    <div className="flex gap-3">
                                        <div className="flex-grow bg-white/80 backdrop-blur-md border border-primary/20 rounded-xl px-4 py-3 font-mono text-sm text-primary font-bold truncate">
                                            workbridge.io/ref/usr_{user?.id?.substring(0, 8)}
                                        </div>
                                        <button
                                            onClick={() => {
                                                navigator.clipboard.writeText(`workbridge.io/ref/usr_${user?.id?.substring(0, 8)}`);
                                                toast.success('Link copied to clipboard!');
                                            }}
                                            className="bg-textDark hover:bg-black text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg"
                                        >
                                            Copy Link
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="p-6 rounded-2xl bg-slate-50 border border-border/60">
                                    <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center mb-4">
                                        <Users size={20} />
                                    </div>
                                    <h4 className="font-black text-textDark mb-2">Network Growth</h4>
                                    <p className="text-xs text-textMuted font-medium leading-relaxed">Expand the community and help your friends find elite talent or high-paying projects.</p>
                                </div>
                                <div className="p-6 rounded-2xl bg-slate-50 border border-border/60">
                                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-4">
                                        <Award size={20} />
                                    </div>
                                    <h4 className="font-black text-textDark mb-2">Earn Rewards</h4>
                                    <p className="text-xs text-textMuted font-medium leading-relaxed">Receive platform credits for every friend who signs up and starts working.</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'seller' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h2 className="text-xl font-black text-textDark mb-2">Become a Seller</h2>
                            <p className="text-textMuted mb-8 font-medium">Transform your skills into a thriving business on WorkBridge.</p>

                            <div className="relative rounded-3xl overflow-hidden mb-10 group">
                                <div className="absolute inset-0 bg-gradient-to-r from-primary to-emerald-600 opacity-90"></div>
                                <div className="relative z-10 p-10 text-white">
                                    <h3 className="text-3xl font-black mb-4 tracking-tight">Ready to earn on your own terms?</h3>
                                    <p className="text-white/80 font-bold mb-8 max-w-lg leading-relaxed">
                                        Join thousands of elite freelancers who use WorkBridge to find premium clients and manage their projects with AI-driven precision.
                                    </p>

                                    <div className="space-y-4 mb-10">
                                        {[
                                            'Access to high-budget direct hire contracts',
                                            'AI-enhanced proposal writing & matching',
                                            'Secure milestone-based payment protection',
                                            'Zero-commission trials for early adopters'
                                        ].map((benefit, i) => (
                                            <div key={i} className="flex items-center gap-3 text-sm font-bold">
                                                <CheckCircle size={18} className="text-white" />
                                                {benefit}
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        onClick={() => navigate('/onboarding/seller')}
                                        className="bg-white text-primary hover:bg-slate-50 px-8 py-4 rounded-2xl font-black text-lg transition-all shadow-xl hover:scale-105 active:scale-95"
                                    >
                                        Start Selling Now
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {activeTab === 'general' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            {/* Visual Profile Brief */}
                            <div className="flex items-center gap-7 mb-10 pb-8 border-b border-border/40">
                                <div className="relative group">
                                    <input
                                        type="file"
                                        ref={fileInputRef}
                                        onChange={handleAvatarChange}
                                        className="hidden"
                                        accept="image/*"
                                    />
                                    <div className="w-24 h-24 rounded-2xl bg-primary/5 border border-primary/20 flex items-center justify-center overflow-hidden shadow-sm transition-transform group-hover:scale-105">
                                        {user?.profilePictureUrl ? (
                                            <img src={user.profilePictureUrl} alt={user.username} className="w-full h-full object-cover" />
                                        ) : (
                                            <User size={40} className="text-primary" />
                                        )}
                                    </div>
                                    <button
                                        onClick={handleAvatarClick}
                                        className="absolute -bottom-2 -right-2 bg-textDark text-white p-2 rounded-lg shadow-lg hover:bg-black transition-all group-hover:scale-110"
                                    >
                                        <Camera size={14} />
                                    </button>
                                </div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-2xl font-black text-textDark tracking-tight">{user?.username}</h2>
                                        <span className="px-3 py-1 bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest rounded-full border border-primary/10">
                                            {user?.role || 'User'}
                                        </span>
                                    </div>
                                    <p className="text-[#62646a] font-medium mt-1">{user?.email}</p>
                                    <div className="flex gap-4 mt-3">
                                        <div className="flex items-center gap-1.5 text-xs text-textMuted font-bold">
                                            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                                            Active Account
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <h2 className="text-xl font-black text-textDark mb-8">Personal Information</h2>

                            <form onSubmit={handleUpdateUsername} className="mb-10">
                                <label className="block text-xs font-black uppercase tracking-widest text-[#62646a] mb-2">Username</label>
                                <div className="flex gap-3">
                                    <div className="relative flex-grow">
                                        <AtSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input
                                            type="text"
                                            value={username}
                                            onChange={(e) => setUsername(e.target.value)}
                                            className="w-full bg-slate-50 border border-border/80 rounded-xl py-3 pl-11 pr-4 font-bold text-textDark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        />
                                    </div>
                                    <button disabled={isLoading} className="bg-textDark hover:bg-black text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-black/10 disabled:opacity-50">
                                        Update
                                    </button>
                                </div>
                                <p className="text-[11px] text-textMuted mt-2 italic">This is how you appear to others on the platform.</p>
                            </form>

                            <form onSubmit={handleUpdateEmail}>
                                <label className="block text-xs font-black uppercase tracking-widest text-[#62646a] mb-2">Email Address</label>
                                <div className="flex gap-3">
                                    <div className="relative flex-grow">
                                        <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full bg-slate-50 border border-border/80 rounded-xl py-3 pl-11 pr-4 font-bold text-textDark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all"
                                        />
                                    </div>
                                    <button disabled={isLoading} className="bg-textDark hover:bg-black text-white px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-lg hover:shadow-black/10 disabled:opacity-50">
                                        Change
                                    </button>
                                </div>
                                <p className="text-[11px] text-textMuted mt-2 italic">Requires verification of the new email address.</p>
                            </form>
                        </div>
                    )}

                    {activeTab === 'security' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h2 className="text-xl font-black text-textDark mb-8">Password & Security</h2>

                            <form onSubmit={handleUpdatePassword} className="space-y-6 max-w-md">
                                <PasswordField
                                    label="Current Password"
                                    value={passwords.current}
                                    onChange={(v) => setPasswords({ ...passwords, current: v })}
                                    show={showPasswords}
                                    toggle={() => setShowPasswords(!showPasswords)}
                                />
                                <PasswordField
                                    label="New Password"
                                    value={passwords.new}
                                    onChange={(v) => setPasswords({ ...passwords, new: v })}
                                    show={showPasswords}
                                    toggle={() => setShowPasswords(!showPasswords)}
                                />
                                <PasswordField
                                    label="Confirm New Password"
                                    value={passwords.confirm}
                                    onChange={(v) => setPasswords({ ...passwords, confirm: v })}
                                    show={showPasswords}
                                    toggle={() => setShowPasswords(!showPasswords)}
                                />

                                <button
                                    disabled={isLoading}
                                    className="w-full bg-primary hover:bg-primaryHover text-white py-4 rounded-xl font-bold shadow-lg hover:shadow-primary/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    <Save size={18} />
                                    <span>Update Password</span>
                                </button>
                            </form>
                        </div>
                    )}

                    {activeTab === 'notifications' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h2 className="text-xl font-black text-textDark mb-8">Notification Preferences</h2>

                            <div className="space-y-4">
                                <NotificationToggle
                                    label="Email Notifications"
                                    desc="Receive updates about projects and messages via email."
                                    active={notifications.emailNotifications}
                                    onToggle={() => handleToggleNotification('emailNotifications')}
                                />
                                <NotificationToggle
                                    label="Desktop Notifications"
                                    desc="Show real-time alerts in your browser window."
                                    active={notifications.desktopNotifications}
                                    onToggle={() => handleToggleNotification('desktopNotifications')}
                                />
                                <NotificationToggle
                                    label="Project Updates"
                                    desc="Stay informed when someone bids on or accepts your project."
                                    active={notifications.projectUpdates}
                                    onToggle={() => handleToggleNotification('projectUpdates')}
                                />
                                <NotificationToggle
                                    label="Direct Messages"
                                    desc="Notify me when I receive a new message from a client/freelancer."
                                    active={notifications.directMessages}
                                    onToggle={() => handleToggleNotification('directMessages')}
                                />
                            </div>
                        </div>
                    )}

                    {activeTab === 'danger' && (
                        <div className="animate-in fade-in slide-in-from-right-4 duration-300">
                            <h2 className="text-xl font-black text-danger mb-4">Danger Zone</h2>
                            <p className="text-textMuted mb-8 leading-relaxed">
                                Once you delete your account, there is no going back. Please be certain.
                                All your active projects, proposals, and credits will be permanently removed.
                            </p>

                            {!showDeleteConfirm ? (
                                <button
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="bg-danger/10 text-danger border border-danger/20 hover:bg-danger hover:text-white px-8 py-4 rounded-xl font-bold transition-all"
                                >
                                    Delete My Account
                                </button>
                            ) : (
                                <div className="bg-danger/5 border border-danger/20 rounded-2xl p-6">
                                    <p className="font-bold text-danger mb-4">Are you absolutely sure?</p>
                                    <div className="flex gap-3">
                                        <button
                                            onClick={handleDeleteAccount}
                                            disabled={isLoading}
                                            className="bg-danger hover:bg-red-600 text-white px-6 py-2.5 rounded-xl font-bold text-sm shadow-lg shadow-danger/20 transition-all disabled:opacity-50"
                                        >
                                            Yes, delete everything
                                        </button>
                                        <button
                                            onClick={() => setShowDeleteConfirm(false)}
                                            className="bg-white border border-border/80 hover:bg-slate-50 text-textDark px-6 py-2.5 rounded-xl font-bold text-sm transition-all"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
};

const PasswordField = ({ label, value, onChange, show, toggle }) => (
    <div>
        <label className="block text-xs font-black uppercase tracking-widest text-[#62646a] mb-2">{label}</label>
        <div className="relative">
            <input
                type={show ? 'text' : 'password'}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full bg-slate-50 border border-border/80 rounded-xl py-3 px-4 font-bold text-textDark focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all pr-12"
            />
            <button
                type="button"
                onClick={toggle}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-textDark transition-colors"
            >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    </div>
);

const NotificationToggle = ({ label, desc, active, onToggle }) => (
    <div className="flex items-center justify-between p-4 bg-slate-50/50 rounded-2xl border border-border/40 hover:bg-slate-50 transition-colors group">
        <div className="min-w-0">
            <h4 className="font-bold text-textDark leading-tight">{label}</h4>
            <p className="text-[11px] text-textMuted mt-0.5">{desc}</p>
        </div>
        <button
            onClick={onToggle}
            className={`w-12 h-6 rounded-full transition-all relative flex items-center px-1 ${active ? 'bg-primary' : 'bg-slate-300'}`}
        >
            <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-all ${active ? 'translate-x-6' : 'translate-x-0'}`} />
        </button>
    </div>
);

export default AccountSettings;
