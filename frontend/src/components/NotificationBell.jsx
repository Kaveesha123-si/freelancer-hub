import { useEffect, useState, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchNotifications, markNotificationRead, markAllNotificationsRead } from '../features/notifications/notificationSlice';
import { Bell, Check, CheckCheck, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

const NotificationBell = () => {
    const dispatch = useDispatch();
    const { notifications, unreadCount, isLoading } = useSelector((state) => state.notifications);
    const { user } = useSelector((state) => state.auth);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    useEffect(() => {
        if (user) {
            dispatch(fetchNotifications());
            // Poll every 30 seconds
            const interval = setInterval(() => dispatch(fetchNotifications()), 30000);
            return () => clearInterval(interval);
        }
    }, [dispatch, user]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleMarkRead = (id) => {
        dispatch(markNotificationRead(id));
    };

    const handleMarkAllRead = () => {
        dispatch(markAllNotificationsRead());
    };

    const formatDate = (dateStr) => {
        try {
            return formatDistanceToNow(new Date(dateStr), { addSuffix: true });
        } catch {
            return 'Just now';
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'PROPOSAL_ACCEPTED': return 'bg-[#19a463]';
            case 'PROPOSAL_REJECTED': return 'bg-[#e74c3c]';
            case 'PROPOSAL_RECEIVED': return 'bg-[#3b82f6]';
            default: return 'bg-[#7a7d85]';
        }
    };

    if (!user) return null;

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 text-[#62646a] hover:text-textDark transition-colors"
            >
                <Bell size={22} />
                {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-[#e74c3c] text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-[380px] bg-white rounded-[4px] border border-border shadow-[0_8px_30px_rgba(0,0,0,0.12)] z-50 overflow-hidden">
                    {/* Header */}
                    <div className="flex justify-between items-center px-5 py-4 border-b border-[#e4e5e7]">
                        <h3 className="font-bold text-textDark text-lg">Notifications</h3>
                        <div className="flex items-center gap-2">
                            {unreadCount > 0 && (
                                <button onClick={handleMarkAllRead} className="text-primary text-xs font-bold hover:underline flex items-center gap-1">
                                    <CheckCheck size={14} /> Mark all read
                                </button>
                            )}
                            <button onClick={() => setIsOpen(false)} className="text-[#7a7d85] hover:text-textDark p-1">
                                <X size={16} />
                            </button>
                        </div>
                    </div>

                    {/* Notifications List */}
                    <div className="max-h-[400px] overflow-y-auto">
                        {isLoading && (
                            <div className="p-8 text-center">
                                <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto"></div>
                            </div>
                        )}

                        {!isLoading && notifications.length === 0 && (
                            <div className="p-8 text-center">
                                <Bell size={32} className="text-[#c5c6c9] mx-auto mb-3" />
                                <p className="text-[#62646a] text-sm">No notifications yet</p>
                            </div>
                        )}

                        {!isLoading && notifications.map((notification) => (
                            <div
                                key={notification.id}
                                className={`px-5 py-4 border-b border-[#f0f0f0] hover:bg-[#fafafa] transition-colors cursor-pointer ${!notification.read ? 'bg-[#f5faff]' : ''}`}
                                onClick={() => !notification.read && handleMarkRead(notification.id)}
                            >
                                <div className="flex items-start gap-3">
                                    <div className={`w-2.5 h-2.5 rounded-full mt-1.5 shrink-0 ${!notification.read ? getTypeColor(notification.type) : 'bg-transparent'}`}></div>
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm ${!notification.read ? 'font-bold text-textDark' : 'text-[#62646a]'}`}>
                                            {notification.title}
                                        </p>
                                        <p className="text-xs text-[#95979d] mt-1 leading-relaxed">{notification.message}</p>
                                        <p className="text-[10px] text-[#b5b6ba] mt-2">{formatDate(notification.createdAt)}</p>
                                    </div>
                                    {!notification.read && (
                                        <button onClick={(e) => { e.stopPropagation(); handleMarkRead(notification.id); }} className="text-[#95979d] hover:text-primary shrink-0 p-1" title="Mark as read">
                                            <Check size={14} />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
