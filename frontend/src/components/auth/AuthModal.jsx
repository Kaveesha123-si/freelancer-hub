import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { X, CheckCircle2, Mail, Apple, Facebook, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { closeAuthModal, setAuthModalMode, openOnboardingModal } from '../../features/ui/uiSlice';
import { login, register, verifyEmail, verifyLoginOtp, resendCode, reset } from '../../features/auth/authSlice';
import { toast } from 'react-toastify';
import authHero from '../../assets/auth-hero.png';
import usernameHero from '../../assets/auth_username_hero.png';

const AuthModal = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { isOpen, mode } = useSelector((state) => state.ui.authModal);
    const { user, isLoading, isError, isSuccess, message } = useSelector((state) => state.auth);

    const [hasRegistered, setHasRegistered] = useState(false);

    const [showEmailForm, setShowEmailForm] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [regStep, setRegStep] = useState(1); // 1: Social, 2: Email, 3: Username, 4: Verification
    const [loginStep, setLoginStep] = useState(1); // 1: Credentials, 2: OTP
    const [otp, setOtp] = useState(['', '', '', '', '', '']); // 6-digit OTP
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        username: '',
        role: 'ROLE_CLIENT',
    });

    const { email, password, username, role } = formData;

    // Password requirements logic
    const passwordRequirements = [
        { label: "At least 8 characters", met: password.length >= 8 },
        { label: "At least 1 uppercase letter", met: /[A-Z]/.test(password) },
        { label: "At least 1 lowercase letter", met: /[a-z]/.test(password) },
        { label: "At least 1 number", met: /[0-9]/.test(password) },
    ];

    const allRequirementsMet = passwordRequirements.every(req => req.met);
    const isOtpComplete = otp.every(digit => digit !== '');

    useEffect(() => {
        if (isError) {
            toast.error(message);
            dispatch(reset());
        }

        if (isSuccess) {
            if (message === 'Verification code resent!') {
                toast.success(message);
                dispatch(reset());
                return;
            }

            if (mode === 'login' && user?.otpRequired && loginStep === 1) {
                setLoginStep(2);
                setOtp(['', '', '', '', '', '']);
                toast.success('Login code sent to your email!');
                dispatch(reset());
                return;
            }

            if (regStep === 3) {
                // Successfully registered or updated inactive account, now move to verification
                setRegStep(4);
                setHasRegistered(true);
                toast.success('Check your email for the verification code!');
                dispatch(reset());
            } else if (regStep === 4 || (mode === 'login' && loginStep === 2)) {
                // Successfully verified
                const isRegistration = mode === 'register' || regStep === 4;

                toast.success(mode === 'login' ? 'Welcome back!' : 'Email verified successfully!');

                // If this was a registration verification, navigate to role selection
                if (isRegistration) {
                    navigate('/role-selection');
                } else {
                    // Successful login after OTP
                    const targetPath = user?.role === 'ROLE_CLIENT' ? '/client/dashboard' : '/freelancer/dashboard';
                    navigate(targetPath);
                }

                dispatch(closeAuthModal());
                dispatch(reset());
            } else if (mode === 'login' && !user?.otpRequired) {
                // Successful login without OTP
                const targetPath = user?.role === 'ROLE_CLIENT' ? '/client/dashboard' : '/freelancer/dashboard';
                navigate(targetPath);
                dispatch(closeAuthModal());
                dispatch(reset());
            }
        }
    }, [user, isError, isSuccess, message, mode, dispatch, regStep, loginStep, hasRegistered, navigate]);

    useEffect(() => {
        setShowEmailForm(false);
        setRegStep(1);
        setLoginStep(1);
        setShowPassword(false);
        setOtp(['', '', '', '', '', '']);
    }, [mode, isOpen, dispatch]);

    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    const handleOtpChange = (element, index) => {
        if (isNaN(element.value)) return false;
        const newOtp = [...otp];
        newOtp[index] = element.value;
        setOtp(newOtp);

        // Focus next input
        if (element.nextSibling && element.value !== '') {
            element.nextSibling.focus();
        }
    };

    const handleOtpKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && e.target.previousSibling) {
            e.target.previousSibling.focus();
        }
    };

    const handleContinue = (e) => {
        if (e) e.preventDefault();
        if (mode === 'login') {
            if (loginStep === 1) {
                dispatch(login({ username, password }));
            } else if (loginStep === 2 && isOtpComplete) {
                dispatch(verifyLoginOtp({ username, code: otp.join('') }));
            }
        } else {
            if (regStep === 2 && allRequirementsMet) {
                setRegStep(3);
            } else if (regStep === 3 && username) {
                dispatch(register({ ...formData }));
            } else if (regStep === 4 && isOtpComplete) {
                dispatch(verifyEmail({ username, code: otp.join('') }));
            }
        }
    };

    const handleResendCode = async () => {
        dispatch(resendCode(user?.username || username));
    };

    const handleRemindLater = () => {
        toast.info("Registration saved! You can verify your email later.");
        dispatch(closeAuthModal());
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
            <div
                className="relative bg-white w-full max-w-[900px] h-[660px] rounded-[32px] overflow-hidden shadow-2xl flex flex-col md:flex-row animate-in zoom-in-95 duration-300"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={() => dispatch(closeAuthModal())}
                    className="absolute top-6 right-6 z-[60] p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all"
                >
                    <X className="w-6 h-6" />
                </button>

                {/* Left Panel */}
                <div className="hidden md:flex md:w-[40%] bg-[#400d12] relative overflow-hidden flex-col shrink-0 transition-colors duration-500">
                    {/* Hero Image at Top */}
                    <div className="relative h-[55%] overflow-hidden">
                        <img
                            src={regStep === 3 ? usernameHero : authHero}
                            alt="Success"
                            className="w-full h-full object-cover object-center opacity-90 brightness-90 animate-in fade-in zoom-in-110 duration-1000"
                            key={regStep === 3 ? 'username' : (regStep === 4 || loginStep === 2 ? 'verify' : 'auth')}
                        />
                        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#400d12]"></div>

                        {/* Floating Step-Specific Graphics */}
                        <div className="absolute inset-0 pointer-events-none">
                            {regStep === 3 && (
                                <>
                                    <div className="absolute top-10 left-10 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg flex items-center gap-3 animate-in slide-in-from-left-8 duration-700 delay-300">
                                        <div className="w-8 h-8 rounded-full bg-pink-100 overflow-hidden">
                                            <img src="https://i.pravatar.cc/150?u=faith" alt="Faith" className="w-full h-full object-cover" />
                                        </div>
                                        <span className="text-[#404145] font-bold text-sm">Faith</span>
                                        <CheckCircle2 className="w-4 h-4 text-[#1dbf73]" />
                                    </div>
                                    <div className="absolute top-32 right-8 bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow-lg flex items-center gap-3 animate-in slide-in-from-right-8 duration-700 delay-500">
                                        <div className="w-8 h-8 rounded-full bg-blue-100 overflow-hidden">
                                            <img src="https://i.pravatar.cc/150?u=jonathan" alt="Jonthan" className="w-full h-full object-cover" />
                                        </div>
                                        <span className="text-[#404145] font-bold text-sm">Jonthan_coleman</span>
                                        <CheckCircle2 className="w-4 h-4 text-[#1dbf73]" />
                                    </div>
                                </>
                            )}

                            {(regStep === 4 || loginStep === 2) && (
                                <div className="absolute inset-0 flex items-center justify-center p-12">
                                    <div className="relative w-full max-w-[200px] aspect-[4/3] bg-white/10 rounded-xl border border-white/20 backdrop-blur-sm p-4 animate-in zoom-in-90 duration-700">
                                        <div className="w-full h-2 bg-white/20 rounded-full mb-3"></div>
                                        <div className="space-y-2">
                                            <div className="w-full h-1 bg-white/10 rounded-full"></div>
                                            <div className="w-4/5 h-1 bg-white/10 rounded-full"></div>
                                            <div className="w-full h-1 bg-white/10 rounded-full"></div>
                                            <div className="w-3/4 h-1 bg-white/10 rounded-full"></div>
                                        </div>
                                        {/* Envelope Overlay */}
                                        <div className="absolute -top-6 -right-6 w-16 h-16 bg-[#1dbf73] rounded-2xl shadow-xl flex items-center justify-center animate-bounce-subtle">
                                            <Mail className="w-8 h-8 text-white" />
                                            <div className="absolute -top-1 -right-1 w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-md">
                                                <CheckCircle2 className="w-4 h-4 text-[#1dbf73]" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Text at Bottom */}
                    <div className="relative z-10 p-10 space-y-6 text-white flex-grow">
                        <h2 className="text-3xl font-bold leading-tight">
                            {regStep === 3 ? "Choose a username" : (regStep === 4 || loginStep === 2) ? (mode === 'login' ? "Verify your login" : "Confirm your email") : "Success starts here"}
                        </h2>
                        <ul className="space-y-4">
                            {((regStep === 4 || loginStep === 2) ? [
                                mode === 'login' ? "Security first" : "Verify your account",
                                mode === 'login' ? "Protect your profile" : "Secure your information",
                                mode === 'login' ? "Access your dashboard" : "Start your journey"
                            ] : regStep === 3 ? [
                                "Create a unique identity",
                                "Showcase your professional brand",
                                "Build trust with your community"
                            ] : [
                                "Over 700 categories",
                                "Quality work done faster",
                                "Access to talent and businesses across the globe"
                            ]).map((item, idx) => (
                                <li key={idx} className="flex gap-3 items-start text-sm text-white/80 animate-in slide-in-from-left-4 duration-500" style={{ transitionDelay: `${idx * 100}ms` }}>
                                    <CheckCircle2 className="w-5 h-5 text-white/40 shrink-0" />
                                    <span>{item}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* Right Panel - Dynamic Content */}
                <div className="w-full md:w-[60%] bg-white overflow-y-auto custom-scrollbar flex items-center relative">
                    <div className="w-full h-full p-8 md:px-16 md:py-12 flex flex-col justify-center">
                        <div className="w-full max-w-[420px] mx-auto text-center space-y-8">

                            {/* Step 1: Social & Email Link View */}
                            {regStep === 1 && (
                                <div className="space-y-8 animate-in fade-in slide-in-from-left-4 duration-300">
                                    <div className="space-y-3">
                                        <h3 className="text-[32px] font-bold text-[#404145] leading-tight">
                                            {mode === 'login' ? 'Sign in to your account' : 'Create a new account'}
                                        </h3>
                                        <p className="text-[15px] text-[#74767e]">
                                            {mode === 'login' ? (
                                                <>Don't have an account? <button onClick={() => dispatch(setAuthModalMode('register'))} className="text-[#404145] font-bold underline hover:no-underline font-semibold leading-6">Join here</button></>
                                            ) : (
                                                <>Already have an account? <button onClick={() => dispatch(setAuthModalMode('login'))} className="text-[#404145] font-bold underline hover:no-underline font-semibold leading-6">Sign in</button></>
                                            )}
                                        </p>
                                    </div>

                                    <div className="space-y-3">
                                        <SocialButtons />
                                    </div>

                                    <div className="text-[#b5b6ba] text-[15px] font-medium flex flex-col gap-2">
                                        <span>Or <button onClick={() => setRegStep(2)} className="text-[#74767e] underline hover:no-underline font-semibold">use your email</button></span>
                                        <span className="text-xs text-gray-400 font-normal">Additional verification may be required at a later stage</span>
                                    </div>
                                </div>
                            )}

                            {/* Step 2: Email & Password View */}
                            {regStep === 2 && (
                                <div className="space-y-6 text-left animate-in fade-in slide-in-from-right-4 duration-300">
                                    <button
                                        onClick={() => setRegStep(1)}
                                        className="flex items-center gap-2 text-[#404145] font-bold hover:text-black transition-colors"
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                        Back
                                    </button>

                                    <div className="space-y-1">
                                        <h3 className="text-[28px] font-bold text-[#404145]">{mode === 'login' ? 'Login to your account' : 'Continue with your email'}</h3>
                                        <p className="text-[15px] text-[#74767e]">{mode === 'login' ? 'Enter your username and password' : 'Additional verification may be required at a later stage'}</p>
                                    </div>

                                    <form onSubmit={handleContinue} className="space-y-6">
                                        <div className="space-y-2">
                                            <label className="block text-[#404145] font-bold text-[15px]">{mode === 'login' ? 'Username or Email' : 'Email'}</label>
                                            <input
                                                type={mode === 'login' ? "text" : "email"}
                                                name={mode === 'login' ? "username" : "email"}
                                                placeholder={mode === 'login' ? "Username" : "name@email.com"}
                                                className="w-full p-3.5 rounded-xl border border-[#b5b6ba] outline-none focus:border-[#404145] transition-all text-[15px] placeholder:text-[#b5b6ba]"
                                                value={mode === 'login' ? username : email}
                                                onChange={onChange}
                                                required
                                            />
                                        </div>

                                        <div className="space-y-2 relative">
                                            <label className="block text-[#404145] font-bold text-[15px]">Password</label>
                                            <div className="relative">
                                                <input
                                                    type={showPassword ? "text" : "password"}
                                                    name="password"
                                                    className="w-full p-3.5 pr-12 rounded-xl border border-[#e4e5e7] outline-none focus:border-[#b5b6ba] transition-all text-[15px]"
                                                    value={password}
                                                    onChange={onChange}
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowPassword(!showPassword)}
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1"
                                                >
                                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                                </button>
                                            </div>
                                        </div>

                                        {mode === 'register' && (
                                            <div className="space-y-2.5 pt-1">
                                                {passwordRequirements.map((req, i) => (
                                                    <div key={i} className="flex items-center gap-2 text-[14px] text-[#74767e] font-medium leading-tight">
                                                        <CheckCircle2 className={`w-[18px] h-[18px] transition-colors duration-300 ${req.met ? 'text-[#1dbf73]' : 'text-[#b5b6ba]'}`} />
                                                        <span className={req.met ? 'text-[#404145]' : ''}>{req.label}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        <button
                                            type="submit"
                                            disabled={isLoading || (mode === 'register' && !allRequirementsMet)}
                                            className={`w-full py-3.5 rounded-xl font-bold text-[16px] transition-all shadow-md active:scale-[0.98] mt-4 ${(mode === 'register' && !allRequirementsMet)
                                                ? 'bg-[#efeff0] text-[#b5b6ba] cursor-not-allowed'
                                                : 'bg-[#1dbf73] text-white hover:bg-[#19a463]'
                                                }`}
                                        >
                                            {isLoading ? 'Processing...' : 'Continue'}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {/* Step 3: Choose Username View */}
                            {mode === 'register' && regStep === 3 && (
                                <div className="space-y-6 text-left animate-in fade-in slide-in-from-right-4 duration-300">
                                    <button
                                        onClick={() => setRegStep(2)}
                                        className="flex items-center gap-2 text-[#404145] font-bold hover:text-black transition-colors"
                                    >
                                        <ArrowLeft className="w-5 h-5" />
                                        Back
                                    </button>

                                    <div className="space-y-2">
                                        <h3 className="text-[28px] font-bold text-[#404145]">Get your profile started</h3>
                                        <p className="text-[15px] text-[#74767e] leading-relaxed">
                                            Add a username that shows how you'll appear to others. You can't change your username later.
                                        </p>
                                    </div>

                                    <form onSubmit={handleContinue} className="space-y-6 pt-4">
                                        <div className="space-y-2">
                                            <label className="block text-[#404145] font-bold text-[15px]">Choose a username</label>
                                            <input
                                                type="text"
                                                name="username"
                                                placeholder="john_smith"
                                                className="w-full p-3.5 rounded-xl border-2 border-[#1dbf73] outline-none focus:ring-4 focus:ring-[#1dbf73]/10 transition-all text-[15px] placeholder:text-gray-300"
                                                value={username}
                                                onChange={onChange}
                                                required
                                                autoFocus
                                            />
                                            <p className="text-xs text-[#74767e] font-medium pt-1">Build trust by using your real name</p>
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isLoading || !username}
                                            className={`w-full py-4 rounded-xl font-bold text-[16px] transition-all shadow-md active:scale-[0.98] mt-6 ${!username
                                                ? 'bg-[#efeff0] text-[#b5b6ba] cursor-not-allowed'
                                                : 'bg-[#1dbf73] text-white hover:bg-[#19a463]'
                                                }`}
                                        >
                                            {isLoading ? 'Processing...' : 'Continue'}
                                        </button>
                                    </form>
                                </div>
                            )}

                            {/* Step 4: Confirm Email View */}
                            {((mode === 'register' && regStep === 4) || (mode === 'login' && loginStep === 2)) && (
                                <div className="space-y-8 text-left animate-in fade-in slide-in-from-right-4 duration-300">
                                    <div className="space-y-2">
                                        <h3 className="text-[32px] font-bold text-[#404145]">{mode === 'login' ? 'Verify login' : 'Confirm your email'}</h3>
                                        <p className="text-[15px] text-[#74767e] leading-relaxed">
                                            Enter the verification code we emailed to: <span className="font-bold text-[#404145]">{user?.email || email}</span>.
                                            <button onClick={() => {
                                                if (mode === 'login') {
                                                    setLoginStep(1);
                                                } else {
                                                    setRegStep(2);
                                                    setHasRegistered(false);
                                                }
                                            }} className="text-[#404145] text-[15px] font-bold underline hover:no-underline ml-1">
                                                {mode === 'login' ? '(Use a different account)' : '(Use a different email)'}
                                            </button>
                                        </p>
                                        {!hasRegistered && mode === 'register' && (
                                            <p className="text-xs text-orange-600 font-medium mt-1">
                                                Tip: If you already registered with this username, we've updated your email and sent a new code.
                                            </p>
                                        )}
                                    </div>

                                    <div className="pt-4">
                                        <div className="flex gap-2.5 mb-8">
                                            {otp.map((data, index) => (
                                                <input
                                                    key={index}
                                                    type="text"
                                                    maxLength="1"
                                                    className="w-full h-[60px] md:h-[70px] border-2 border-gray-100 rounded-xl text-center text-2xl font-bold focus:border-[#404145] focus:outline-none transition-all shadow-sm"
                                                    value={data}
                                                    onChange={(e) => handleOtpChange(e.target, index)}
                                                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                                                    onFocus={(e) => e.target.select()}
                                                />
                                            ))}
                                        </div>

                                        <button
                                            onClick={handleResendCode}
                                            disabled={isLoading}
                                            className="text-[15px] font-bold text-[#404145] underline hover:no-underline disabled:opacity-50"
                                        >
                                            {isLoading ? 'Sending...' : 'Resend code'}
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-end pt-12 mt-8">
                                        <button
                                            onClick={handleContinue}
                                            disabled={isLoading || !isOtpComplete}
                                            className={`px-10 py-3 rounded-xl font-bold text-[16px] transition-all shadow-sm active:scale-[0.95] ${!isOtpComplete
                                                ? 'bg-[#efeff0] text-[#b5b6ba] cursor-not-allowed'
                                                : 'bg-[#1dbf73] text-white hover:bg-[#19a463]'
                                                }`}
                                        >
                                            {isLoading ? 'Processing...' : 'Submit'}
                                        </button>
                                    </div>
                                </div>
                            )}

                            <p className="text-[12px] text-[#b5b6ba] text-center leading-relaxed font-medium mt-10">
                                By joining, you agree to the WorkBridge <span className="text-[#1dbf73] underline cursor-pointer hover:no-underline">Terms of Service</span> and to occasionally receive emails from us. Please read our <span className="text-[#1dbf73] underline cursor-pointer hover:no-underline">Privacy Policy</span> to learn how we use your personal data.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const SocialButtons = () => (
    <>
        <button className="w-full py-3.5 px-6 rounded-xl border border-[#e4e5e7] flex items-center hover:bg-gray-50 transition-all font-bold text-[#404145] text-lg lg:text-xl">
            <svg className="w-6 h-6 mr-4" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                <path d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" fill="#FFC107" />
                <path d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" fill="#FF3D00" />
                <path d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" fill="#4CAF50" />
                <path d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" fill="#1976D2" />
            </svg>
            <span className="flex-grow text-center">Continue with Google</span>
        </button>
        <button className="w-full py-3.5 px-6 rounded-xl border border-[#e4e5e7] flex items-center hover:bg-gray-50 transition-all font-bold text-[#404145] text-lg lg:text-xl">
            <Apple className="w-6 h-6 mr-4 text-black fill-current" />
            <span className="flex-grow text-center">Continue with Apple</span>
        </button>
        <button className="w-full py-3.5 px-6 rounded-xl border border-[#e4e5e7] flex items-center hover:bg-gray-50 transition-all font-bold text-[#404145] text-lg lg:text-xl">
            <Facebook className="w-6 h-6 mr-4 text-[#1877F2] fill-current" />
            <span className="flex-grow text-center">Continue with Facebook</span>
        </button>
    </>
);

export default AuthModal;
