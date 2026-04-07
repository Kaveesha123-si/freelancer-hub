import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage, fetchChatHistory, addMessageLocal, deleteMessage, markAsRead } from '../../features/messages/messageSlice';
import { Send, User, Clock, Check, CheckCheck, X, Minimize2, Maximize2, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

const ChatBox = ({ contractId, otherPartyName, onClose }) => {
    const [newMessage, setNewMessage] = useState('');
    const [deletingMessage, setDeletingMessage] = useState(null); // stores { id, isOwn }
    const [isMinimized, setIsMinimized] = useState(false);
    const dispatch = useDispatch();
    const { messages, isLoading } = useSelector((state) => state.messages);
    const { user } = useSelector((state) => state.auth);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        dispatch(fetchChatHistory(contractId));
        dispatch(markAsRead(contractId));

        // Polling for new messages every 5 seconds (Simple "Real-time")
        const interval = setInterval(() => {
            dispatch(fetchChatHistory(contractId));
            dispatch(markAsRead(contractId));
        }, 5000);

        return () => clearInterval(interval);
    }, [dispatch, contractId]);

    useEffect(() => {
        console.log("ChatBox messages updated:", messages);
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = (e) => {
        e.preventDefault();
        if (newMessage.trim() === '') return;

        const messageData = {
            contractId,
            content: newMessage,
        };

        dispatch(sendMessage(messageData));
        setNewMessage('');
    };

    const handleDeleteMessage = async (mode) => {
        if (!deletingMessage?.id) return;

        try {
            await dispatch(deleteMessage({ messageId: deletingMessage.id, mode })).unwrap();
            toast.success(mode === 'everyone' ? "Message deleted for everyone" : "Message hidden");
            setDeletingMessage(null);
        } catch (err) {
            console.error("Delete error:", err);
            toast.error("Failed to delete message");
        }
    };

    if (isMinimized) {
        return (
            <div className="fixed bottom-6 right-6 w-72 bg-primary text-white p-4 rounded-t-xl shadow-2xl flex justify-between items-center cursor-pointer hover:bg-primaryHover transition-all z-50" onClick={() => setIsMinimized(false)}>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold">
                        {otherPartyName?.charAt(0) || 'C'}
                    </div>
                    <span className="font-bold text-sm">Chat: {otherPartyName}</span>
                </div>
                <div className="flex items-center gap-2">
                    <Maximize2 size={16} />
                    <X size={18} onClick={(e) => { e.stopPropagation(); onClose(); }} />
                </div>
            </div>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 w-[400px] h-[550px] bg-white rounded-t-2xl shadow-[0_10px_40px_rgba(0,0,0,0.2)] flex flex-col z-50 border border-border animate-in slide-in-from-bottom-10">
            {/* Header */}
            <div className="p-4 bg-primary text-white rounded-t-2xl flex justify-between items-center shadow-md">
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/30 flex items-center justify-center text-lg font-bold">
                            {otherPartyName?.charAt(0) || 'C'}
                        </div>
                        <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-400 border-2 border-primary rounded-full"></div>
                    </div>
                    <div>
                        <h3 className="font-bold text-sm leading-tight text-white">{otherPartyName}</h3>
                        <p className="text-[10px] text-white/70 flex items-center gap-1 uppercase tracking-wider font-bold">
                            Active Project Chat
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <button onClick={() => setIsMinimized(true)} className="hover:bg-white/20 p-1.5 rounded-full transition-colors">
                        <Minimize2 size={18} />
                    </button>
                    <button onClick={onClose} className="hover:bg-white/20 p-1.5 rounded-full transition-colors">
                        <X size={20} />
                    </button>
                </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#f8f9fa] custom-scrollbar">
                {isLoading && messages.length === 0 ? (
                    <div className="flex justify-center items-center h-full">
                        <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full font-bold"></div>
                    </div>
                ) : messages.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-center p-8">
                        <div className="w-16 h-16 rounded-full bg-indigo-50 flex items-center justify-center text-primary mb-4">
                            <Send size={24} />
                        </div>
                        <p className="text-textDark font-bold text-sm mb-1">Send a message to start chatting</p>
                        <p className="text-[#62646a] text-xs">Communication is key to a successful project.</p>
                    </div>
                ) : (
                    messages.map((msg, index) => {
                        const isOwn = msg.senderId === user.id;
                        return (
                            <div key={msg.id || index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] rounded-2xl p-3 px-4 shadow-sm relative group ${isOwn ? 'bg-primary text-white rounded-tr-none' : 'bg-white text-textDark border border-border shadow-sm rounded-tl-none'}`}>
                                    <p className="text-sm leading-relaxed">{msg.content}</p>
                                    <div className={`flex items-center gap-1.5 mt-1.5 ${isOwn ? 'justify-end' : 'justify-start'}`}>
                                        <div className="flex items-center relative">
                                            <button
                                                onClick={() => setDeletingMessage({ id: msg.id, isOwn })}
                                                className={`p-1 mr-1 text-white hover:text-red-200 transition-all flex items-center justify-center rounded-full bg-white/20`}
                                                title="Delete options"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                        <span className={`text-[9px] font-bold ${isOwn ? 'text-white/70' : 'text-[#95979d]'}`}>
                                            {msg.timestamp ? format(new Date(msg.timestamp), 'h:mm a') : 'Just now'}
                                        </span>
                                        {isOwn && <CheckCheck size={10} className="text-white/70" />}
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-4 bg-white border-t border-border rounded-b-2xl">
                <div className="relative flex items-center gap-2">
                    <input
                        type="text"
                        placeholder="Type your message here..."
                        className="w-full bg-[#f4f5f7] border-none rounded-full py-3 px-5 text-sm focus:ring-2 focus:ring-primary/20 placeholder:text-[#95979d] font-medium"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className={`p-2.5 rounded-full transition-all flex items-center justify-center ${newMessage.trim() ? 'bg-primary text-white shadow-lg hover:scale-110' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}
                    >
                        <Send size={18} fill={newMessage.trim() ? 'currentColor' : 'none'} />
                    </button>
                </div>
            </form>
            {/* Delete Modal */}
            {deletingMessage && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] z-[100] flex items-center justify-center p-6 animate-in fade-in duration-200 rounded-2xl">
                    <div className="bg-white w-full rounded-2xl shadow-2xl p-6 animate-in zoom-in-95 duration-200">
                        <h4 className="text-xl font-bold text-textDark mb-6">Delete message?</h4>
                        <div className="flex flex-col gap-3 items-end">
                            {deletingMessage.isOwn && (
                                <button
                                    onClick={() => handleDeleteMessage('everyone')}
                                    className="px-6 py-2.5 rounded-full border border-border text-emerald-600 font-bold hover:bg-emerald-50 transition-colors"
                                >
                                    Delete for everyone
                                </button>
                            )}
                            <button
                                onClick={() => handleDeleteMessage('me')}
                                className="px-6 py-2.5 rounded-full border border-border text-emerald-600 font-bold hover:bg-emerald-50 transition-colors"
                            >
                                Delete for me
                            </button>
                            <button
                                onClick={() => setDeletingMessage(null)}
                                className="px-6 py-2.5 rounded-full border border-border text-emerald-600 font-bold hover:bg-emerald-50 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatBox;
