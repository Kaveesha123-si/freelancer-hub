import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login, verifyLoginOtp, resendCode, reset } from '../../features/auth/authSlice';
import { toast } from 'react-toastify';

const Login = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        role: 'ROLE_CLIENT'
    });
    const [loginStep, setLoginStep] = useState(1); // 1: Credentials, 2: OTP
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const { username, password, role } = formData;
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user, isLoading, isError, isSuccess, message } = useSelector(
        (state) => state.auth
    );

    const isOtpComplete = otp.every(digit => digit !== '');

    useEffect(() => {
        if (isError) {
            toast.error(message);
            dispatch(reset());
        }
        if (isSuccess) {
            if (user?.otpRequired && loginStep === 1) {
                setLoginStep(2);
                toast.success('Login code sent to your email!');
                dispatch(reset());
                return;
            }

            if (user && !user.otpRequired) {
                if (user.role === 'ROLE_CLIENT') navigate('/client/dashboard');
                else if (user.role === 'ROLE_FREELANCER') navigate('/freelancer/dashboard');
                else if (user.role === 'ROLE_ADMIN') navigate('/admin/dashboard');
                else navigate('/');
                dispatch(reset());
            }
        }
    }, [user, isError, isSuccess, message, navigate, dispatch, loginStep]);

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
        if (element.nextSibling && element.value !== '') {
            element.nextSibling.focus();
        }
    };

    const handleOtpKeyDown = (e, index) => {
        if (e.key === 'Backspace' && !otp[index] && e.target.previousSibling) {
            e.target.previousSibling.focus();
        }
    };

    const onSubmit = (e) => {
        e.preventDefault();
        if (loginStep === 1) {
            dispatch(login({ username, password }));
        } else if (loginStep === 2 && isOtpComplete) {
            dispatch(verifyLoginOtp({ username, code: otp.join('') }));
        }
    };

    const handleResendOtp = () => {
        dispatch(resendCode(username));
    };

    return (
        <div className="flex items-center justify-center min-h-[90vh] bg-white">
            <div className="w-full max-w-[480px] p-8 md:p-12">
                <h2 className="text-[32px] font-bold mb-10 text-center text-[#404145] tracking-tight">
                    {loginStep === 1 ? 'Sign In to WorkBridge' : 'Verify Your Login'}
                </h2>

                <form onSubmit={onSubmit} className="space-y-6">
                    {loginStep === 1 ? (
                        <>
                            <div>
                                <label className="block text-[#404145] font-bold mb-2.5 text-[15px]">Username or Email</label>
                                <input
                                    type="text"
                                    className="w-full px-4 py-3.5 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145] text-[#404145] placeholder-[#b5b6ba] transition-all"
                                    name="username"
                                    value={username}
                                    onChange={onChange}
                                    required
                                    placeholder="Username or email"
                                />
                            </div>

                            <div>
                                <div className="flex justify-between items-center mb-2.5">
                                    <label className="block text-[#404145] font-bold text-[15px]">Password</label>
                                    <Link className="text-[#1dbf73] text-[15px] font-semibold hover:underline">Forgot password?</Link>
                                </div>
                                <input
                                    type="password"
                                    className="w-full px-4 py-3.5 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145] text-[#404145] placeholder-[#b5b6ba] transition-all"
                                    name="password"
                                    value={password}
                                    onChange={onChange}
                                    required
                                    placeholder="Password"
                                />
                            </div>
                        </>
                    ) : (
                        <div className="space-y-6">
                            <p className="text-center text-[#74767e] text-[15px]">
                                Enter the 6-digit code sent to your email for <span className="font-bold text-[#404145]">{user?.email}</span>.
                                <button
                                    type="button"
                                    onClick={() => setLoginStep(1)}
                                    className="text-[#404145] font-bold text-sm hover:underline ml-1"
                                >
                                    (Use a different account)
                                </button>
                            </p>
                            <div className="flex gap-2 justify-center">
                                {otp.map((data, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength="1"
                                        className="w-12 h-14 border-2 border-gray-100 rounded-lg text-center text-xl font-bold focus:border-[#1dbf73] focus:outline-none transition-all"
                                        value={data}
                                        onChange={(e) => handleOtpChange(e.target, index)}
                                        onKeyDown={(e) => handleOtpKeyDown(e, index)}
                                    />
                                ))}
                            </div>
                            <div className="flex items-center justify-between mt-10">
                                <button
                                    type="button"
                                    onClick={handleResendOtp}
                                    className="text-[#404145] font-bold underline hover:no-underline text-[15px]"
                                    disabled={isLoading}
                                >
                                    Resend code
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (isOtpComplete) {
                                            dispatch(verifyLoginOtp({ username: user?.username || credentials.identifier, code: otp.join('') }));
                                        }
                                    }}
                                    disabled={isLoading || !isOtpComplete}
                                    className={`px-10 py-3 rounded-xl font-bold text-[16px] transition-all shadow-sm ${!isOtpComplete
                                        ? 'bg-[#efeff0] text-[#b5b6ba] cursor-not-allowed'
                                        : 'bg-[#1dbf73] text-white hover:bg-[#19a463]'
                                        }`}
                                >
                                    {isLoading ? 'Processing...' : 'Submit'}
                                </button>
                            </div>
                        </div>
                    )}

                    <button type="submit" className="bg-[#1dbf73] hover:bg-[#19a463] text-white font-bold w-full py-4 mt-2 rounded-md transition-all text-[16px]" disabled={isLoading || (loginStep === 2 && !isOtpComplete)}>
                        {isLoading ? 'Processing...' : (loginStep === 1 ? 'Continue' : 'Verify')}
                    </button>
                </form>

                {loginStep === 1 && (
                    <p className="text-center text-[#7a7d85] mt-10 text-[15px] font-medium">
                        Don't have an account? <Link to="/register" className="text-[#1dbf73] hover:underline font-bold ml-1">Join now</Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default Login;
