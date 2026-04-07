import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, verifyEmail, resendCode, reset } from '../../features/auth/authSlice';
import { toast } from 'react-toastify';

const Register = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        username: '',
        email: '',
        password: '',
        role: 'ROLE_CLIENT'
    });
    const [regStep, setRegStep] = useState(1); // 1: Info, 2: OTP
    const [otp, setOtp] = useState(['', '', '', '', '', '']);

    const { firstName, lastName, username, email, password, role } = formData;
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
            if (regStep === 1) {
                setRegStep(2);
                toast.success('Verification code sent to your email!');
                dispatch(reset());
                return;
            }

            if (regStep === 2 && user) {
                toast.success('Email verified successfully!');
                // Navigate immediately, then reset state
                navigate('/role-selection');
                dispatch(reset());
            }
        }
    }, [user, isError, isSuccess, message, navigate, dispatch, regStep]);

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
        if (regStep === 1) {
            dispatch(register(formData));
        } else if (regStep === 2 && isOtpComplete) {
            dispatch(verifyEmail({ username, code: otp.join('') }));
        }
    };

    const handleResendOtp = () => {
        dispatch(resendCode(username));
    };

    return (
        <div className="flex items-center justify-center min-h-[85vh] py-12 bg-[#f9f9f9]">
            <div className="bg-white p-10 w-full max-w-lg rounded-xl border border-gray-200 shadow-sm">
                <h2 className="text-3xl font-bold mb-8 text-center text-[#404145] tracking-tight">
                    {regStep === 1 ? 'Create a new account' : 'Confirm your email'}
                </h2>

                <form onSubmit={onSubmit} className="space-y-5">
                    {regStep === 1 ? (
                        <>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-[#404145] font-bold mb-2 text-sm">First Name</label>
                                    <input type="text" className="w-full px-4 py-3 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145]" name="firstName" value={firstName} onChange={onChange} required placeholder="John" />
                                </div>
                                <div>
                                    <label className="block text-[#404145] font-bold mb-2 text-sm">Last Name</label>
                                    <input type="text" className="w-full px-4 py-3 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145]" name="lastName" value={lastName} onChange={onChange} required placeholder="Doe" />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[#404145] font-bold mb-2 text-sm">Username (Unique)</label>
                                <input type="text" className="w-full px-4 py-3 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145]" name="username" value={username} onChange={onChange} required placeholder="johndoe123" />
                            </div>

                            <div>
                                <label className="block text-[#404145] font-bold mb-2 text-sm">Email</label>
                                <input type="email" className="w-full px-4 py-3 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145]" name="email" value={email} onChange={onChange} required placeholder="hello@example.com" />
                            </div>

                            <div>
                                <label className="block text-[#404145] font-bold mb-2 text-sm">Password</label>
                                <input type="password" className="w-full px-4 py-3 bg-[#f5faff] border border-[#c5c6c9] rounded-md focus:outline-none focus:border-[#404145]" name="password" value={password} onChange={onChange} required placeholder="Create a strong password" />
                            </div>
                        </>
                    ) : (
                        <div className="space-y-6">
                            <p className="text-center text-[#74767e] text-[15px] mb-8">
                                Enter the 6-digit code sent to: <span className="font-bold text-[#404145]">{email}</span>.
                                <button onClick={() => setRegStep(1)} className="text-[#404145] text-sm font-bold underline hover:no-underline ml-1">(Use a different email)</button>
                            </p>
                            <div className="flex gap-2.5 justify-center mb-8">
                                {otp.map((data, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        maxLength="1"
                                        className="w-12 h-14 border-2 border-gray-100 rounded-xl text-center text-xl font-bold focus:border-[#404145] focus:outline-none transition-all shadow-sm"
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
                                <button type="submit" className="bg-[#1dbf73] hover:bg-[#19a463] text-white font-bold px-10 py-3 rounded-xl transition-all disabled:opacity-50 disabled:bg-[#efeff0] disabled:text-[#b5b6ba]" disabled={isLoading || (regStep === 2 && !isOtpComplete)}>
                                    {isLoading ? 'Processing...' : 'Submit'}
                                </button>
                            </div>
                        </div>
                    )}
                </form>

                {regStep === 1 && (
                    <p className="text-center text-[#62646a] mt-8 text-sm">
                        Already have an account? <Link to="/login" className="text-[#1dbf73] hover:underline font-bold">Sign in</Link>
                    </p>
                )}
            </div>
        </div>
    );
};

export default Register;
