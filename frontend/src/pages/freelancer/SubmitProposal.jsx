import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobById, reset as resetJobs } from '../../features/jobs/jobSlice';
import { submitProposal, fetchMyProposalForJob, uploadFile, withdrawProposal, reset as resetProposals, clearUploadedFile, deleteUploadedFile } from '../../features/proposals/proposalSlice';
import { ChevronLeft, UploadCloud, Info, CheckCircle2, Loader, Clock, X, RotateCcw } from 'lucide-react';

const SubmitProposal = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { currentJob, isLoading: jobLoading } = useSelector((state) => state.jobs || {});
    const { currentProposal, isLoading: proposalLoading, isSuccess, isError, message, isUploading, uploadedFile } = useSelector((state) => state.proposals || {});
    const { user } = useSelector((state) => state.auth || {});

    useEffect(() => {
        dispatch(fetchJobById(id));
        dispatch(fetchMyProposalForJob(id));
        return () => {
            dispatch(resetJobs());
            dispatch(resetProposals());
        };
    }, [dispatch, id]);

    const [formData, setFormData] = useState({
        coverLetter: '',
        budget: '',
        deliveryTime: '7 Days',
        yearsOfExperience: '',
        qualifications: '',
    });

    const [file, setFile] = useState(null);
    const [uploadError, setUploadError] = useState('');
    const [errors, setErrors] = useState({});

    // Pre-fill from existing proposal if available
    useEffect(() => {
        if (currentProposal) {
            setFormData({
                coverLetter: currentProposal.coverLetter || '',
                budget: currentProposal.bidAmount || '',
                deliveryTime: currentProposal.estimatedDuration || '7 Days',
                yearsOfExperience: currentProposal.yearsOfExperience || '',
            });
        } else if (currentJob?.budget && !formData.budget) {
            setFormData(prev => ({ ...prev, budget: currentJob.budget }));
        }
    }, [currentProposal, currentJob]);

    const handleFileChange = async (e) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0];
            setUploadError('');

            const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
            if (!allowedTypes.includes(selectedFile.type)) {
                setUploadError('Only PDF and DOC/DOCX files are allowed.');
                return;
            }

            if (selectedFile.size > 10 * 1024 * 1024) {
                setUploadError('File size must be less than 10MB.');
                return;
            }

            // Automatically delete previously uploaded file if replacing
            if (uploadedFile?.url) {
                dispatch(deleteUploadedFile(uploadedFile.url));
            }

            setFile(selectedFile);
            const result = await dispatch(uploadFile(selectedFile));
            if (result.error) {
                setUploadError(result.payload || 'Upload failed');
                setFile(null);
            }
        }
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.yearsOfExperience || parseInt(formData.yearsOfExperience) < 0) {
            newErrors.yearsOfExperience = 'Please enter a valid number of years.';
        }

        if (!formData.budget || parseFloat(formData.budget) <= 0) {
            newErrors.budget = 'Please enter a positive budget amount.';
        }

        if (!formData.coverLetter || formData.coverLetter.length < 10) {
            newErrors.coverLetter = 'Your cover letter should be at least 10 characters long.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) {
            return;
        }

        const proposalPayload = {
            jobId: id,
            freelancerName: `${user?.firstName || ''} ${user?.lastName || ''}`,
            coverLetter: formData.coverLetter,
            bidAmount: parseFloat(formData.budget),
            estimatedDuration: formData.deliveryTime,
            yearsOfExperience: parseInt(formData.yearsOfExperience) || 0,
            attachmentUrl: uploadedFile?.url || null,
        };

        dispatch(submitProposal(proposalPayload));
    };

    if (isSuccess) {
        return (
            <div className="w-full bg-[#f9f9f9] min-h-[90vh] pb-20 pt-20 flex items-center justify-center font-sans">
                <div className="bg-white p-12 rounded-[4px] border border-border shadow-sm text-center max-w-lg w-full">
                    <div className="w-20 h-20 bg-[#eaf6f0] rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircle2 size={40} className="text-[#19a463]" />
                    </div>
                    <h2 className="text-3xl font-bold text-textDark mb-4 tracking-tight">Proposal Submitted!</h2>
                    <p className="text-[#62646a] text-lg mb-8 leading-relaxed">
                        Your proposal has been successfully sent to the client. We will notify you when they review it.
                    </p>
                    <Link to="/freelancer/proposals" className="bg-primary hover:bg-primaryHover text-white font-bold py-3 px-8 rounded-[4px] transition-colors inline-block w-full">
                        View All My Proposals
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full bg-[#f9f9f9] min-h-[90vh] pb-20 font-sans">
            <div className="max-w-[1000px] mx-auto px-6 lg:px-12 pt-10">

                {/* Header */}
                <div className="mb-8">
                    <button onClick={() => navigate(-1)} className="flex items-center text-[#62646a] hover:text-primary font-semibold mb-6 transition-colors">
                        <ChevronLeft size={20} className="mr-1" /> Back to Search
                    </button>

                    <h1 className="text-3xl font-bold text-textDark tracking-tight mb-2">Submit a Proposal</h1>
                    {jobLoading ? (
                        <div className="animate-pulse space-y-4">
                            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                            <div className="h-20 bg-gray-100 rounded w-full"></div>
                        </div>
                    ) : (
                        <div className="bg-white p-6 rounded-[4px] border border-border shadow-sm mb-8 mt-6">
                            <div className="flex justify-between items-start mb-4">
                                <h2 className="text-xl font-bold text-textDark">{currentJob?.title}</h2>
                                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-xs font-bold">${currentJob?.budget}</span>
                            </div>
                            <p className="text-[#62646a] text-sm mb-4 leading-relaxed line-clamp-3">{currentJob?.description}</p>
                            <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
                                {currentJob?.requiredSkills?.map(skill => (
                                    <span key={skill} className="bg-[#f5f5f5] text-[#62646a] text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider">{skill}</span>
                                ))}
                                <span className="text-xs text-[#95979d] ml-auto flex items-center gap-1"><Clock size={12} /> Posted recently</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-[4px] border border-border shadow-sm space-y-8">

                            {isError && (
                                <div className="bg-red-50 border border-danger text-danger p-4 rounded-[4px] text-sm font-semibold">
                                    Error submitting proposal: {message}
                                </div>
                            )}

                            {currentProposal && (
                                <div className="bg-[#eaf6f0] border border-[#19a463] text-[#19a463] p-4 rounded-[4px] text-sm font-semibold flex items-center gap-3">
                                    <CheckCircle2 size={18} />
                                    <span>You have already submitted a proposal for this job. You are currently viewing your submission.</span>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div>
                                    <label className="block text-textDark font-bold mb-3">Freelancer Name</label>
                                    <input
                                        type="text"
                                        className="input-field bg-[#f5f5f5] cursor-not-allowed"
                                        value={`${user?.firstName || ''} ${user?.lastName || ''}`}
                                        disabled
                                    />
                                    <p className="text-[#95979d] text-xs mt-2">Your profile name will be shown to the client.</p>
                                </div>
                                <div>
                                    <label className="block text-textDark font-bold mb-3">Years of Experience</label>
                                    <input
                                        type="number"
                                        min="0"
                                        className={`input-field ${errors.yearsOfExperience ? 'border-danger focus:ring-danger/20' : ''}`}
                                        placeholder="e.g. 5"
                                        value={formData.yearsOfExperience}
                                        onChange={(e) => {
                                            const val = e.target.value;
                                            if (val === '' || parseInt(val) >= 0) {
                                                setFormData({ ...formData, yearsOfExperience: val });
                                                if (errors.yearsOfExperience) setErrors(prev => ({ ...prev, yearsOfExperience: null }));
                                            }
                                        }}
                                        required
                                    />
                                    {errors.yearsOfExperience && <p className="text-danger text-xs mt-1 font-semibold">{errors.yearsOfExperience}</p>}
                                </div>
                            </div>

                            <hr className="border-[#e4e5e7]" />

                            {/* Terms */}
                            <div>
                                <h3 className="text-xl font-bold text-textDark mb-6 tracking-tight">Proposal Terms</h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-textDark font-bold mb-2 text-sm">Proposed Budget ($)</label>
                                        <div className="relative">
                                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#62646a] font-bold">$</span>
                                            <input
                                                type="number"
                                                min="0"
                                                className={`input-field pl-8 ${errors.budget ? 'border-danger focus:ring-danger/20' : ''}`}
                                                value={formData.budget}
                                                onChange={(e) => {
                                                    const val = e.target.value;
                                                    if (val === '' || parseFloat(val) >= 0) {
                                                        setFormData({ ...formData, budget: val });
                                                        if (errors.budget) setErrors(prev => ({ ...prev, budget: null }));
                                                    }
                                                }}
                                                placeholder="0.00"
                                                required
                                            />
                                        </div>
                                        {errors.budget && <p className="text-danger text-xs mt-1 font-semibold">{errors.budget}</p>}
                                        <p className="text-[#b5b6ba] text-xs mt-2">Client's budget is ${currentJob?.budget || '—'}</p>
                                    </div>
                                    <div>
                                        <label className="block text-textDark font-bold mb-2 text-sm">Delivery Time</label>
                                        <select
                                            className="input-field"
                                            value={formData.deliveryTime}
                                            onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                                        >
                                            <option value="1-3 Days">1-3 Days</option>
                                            <option value="7 Days">7 Days</option>
                                            <option value="14 Days">14 Days</option>
                                            <option value="1 Month">1 Month</option>
                                            <option value="More than 1 Month">More than 1 Month</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <hr className="border-[#e4e5e7]" />

                            {/* Attachments */}
                            <div>
                                <h3 className="text-xl font-bold text-textDark mb-4 tracking-tight">Attachments</h3>
                                <p className="text-[#62646a] text-sm mb-4">Upload a PDF portfolio, resume, or any other documents (max 10MB).</p>

                                {uploadError && (
                                    <div className="bg-red-50 border border-danger text-danger p-3 rounded-[4px] text-sm font-semibold mb-4">
                                        {uploadError}
                                    </div>
                                )}

                                <div className={`relative border-2 border-dashed py-12 text-center transition-colors rounded-[4px] ${uploadedFile ? 'border-[#19a463] bg-[#eaf6f0]' :
                                    isUploading ? 'border-primary bg-blue-50' :
                                        'border-[#c5c6c9] hover:border-textDark bg-transparent'
                                    }`}>
                                    <input
                                        type="file"
                                        id="file-upload"
                                        className="hidden"
                                        accept=".pdf,.doc,.docx"
                                        onChange={handleFileChange}
                                        disabled={isUploading}
                                    />
                                    <label htmlFor="file-upload" className={`w-full h-full absolute inset-0 flex flex-col items-center justify-center ${isUploading ? 'cursor-wait' : 'cursor-pointer'}`}>
                                    </label>
                                    <div className="flex flex-col items-center justify-center pointer-events-none">
                                        <div className={`mb-3 ${uploadedFile ? 'text-[#19a463]' : isUploading ? 'text-primary' : 'text-[#62646a]'}`}>
                                            {isUploading ? <Loader size={32} className="animate-spin" /> :
                                                uploadedFile ? <CheckCircle2 size={32} /> :
                                                    <UploadCloud size={32} strokeWidth={1.5} />}
                                        </div>
                                        <span className="font-bold text-textDark text-[16px] block mb-1">
                                            {isUploading ? 'Uploading...' :
                                                uploadedFile ? `✅ ${uploadedFile.filename} — Uploaded!` :
                                                    'Drag & drop files here to attach'}
                                        </span>
                                        {!file && !isUploading && <span className="text-[#62646a] text-sm">or click to browse (PDF, DOC, DOCX — max 10MB)</span>}
                                        {uploadedFile && (
                                            <div className="flex items-center gap-3 mt-4 relative z-10">
                                                <label
                                                    htmlFor="file-upload"
                                                    className="flex items-center gap-2 bg-textDark text-white px-4 py-2 rounded-[4px] text-sm font-bold hover:bg-black transition-colors cursor-pointer"
                                                >
                                                    <RotateCcw size={14} /> Change File
                                                </label>
                                            </div>
                                        )}
                                        {uploadedFile && <span className="text-[#19a463] text-sm mt-2">File ready to submit with proposal</span>}
                                    </div>
                                </div>
                            </div>

                            <hr className="border-[#e4e5e7]" />

                            {/* Cover Letter */}
                            <div>
                                <label className="block text-textDark font-bold mb-3 text-lg">Cover Letter</label>
                                <p className="text-[#62646a] text-sm mb-4">Introduce yourself and explain why you're a strong candidate for this job.</p>
                                <textarea
                                    className={`input-field min-h-[200px] resize-y ${errors.coverLetter ? 'border-danger focus:ring-danger/20' : ''}`}
                                    placeholder="Hi there! I am interested in this job because..."
                                    value={formData.coverLetter}
                                    onChange={(e) => {
                                        setFormData({ ...formData, coverLetter: e.target.value });
                                        if (errors.coverLetter) setErrors(prev => ({ ...prev, coverLetter: null }));
                                    }}
                                    required
                                />
                                {errors.coverLetter && <p className="text-danger text-xs mt-1 font-semibold">{errors.coverLetter}</p>}
                            </div>

                            <div className="pt-4 flex justify-end gap-4">
                                <button type="button" onClick={() => navigate(-1)} className="text-[#62646a] font-bold hover:bg-[#f5f5f5] px-6 py-3 rounded-[4px] transition-colors">
                                    Cancel
                                </button>
                                {currentProposal && currentProposal.status === 'PENDING' && (
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            if (window.confirm('Are you sure you want to withdraw this proposal?')) {
                                                await dispatch(withdrawProposal(currentProposal.id));
                                                navigate('/freelancer/dashboard');
                                            }
                                        }}
                                        className="text-danger border border-danger/20 hover:bg-red-50 font-bold py-3 px-8 rounded-[4px] transition-colors"
                                    >
                                        Withdraw Proposal
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    disabled={proposalLoading || isUploading || (currentProposal && currentProposal.status !== 'PENDING')}
                                    className="bg-primary hover:bg-primaryHover text-white font-bold py-3 px-10 rounded-[4px] transition-colors flex items-center justify-center min-w-[180px]"
                                >
                                    {proposalLoading ? 'Sending...' : currentProposal ? 'Update Proposal' : 'Submit Proposal'}
                                </button>
                            </div>

                        </form>
                    </div>

                    {/* Right column: Best Practices */}
                    <div className="hidden lg:block space-y-6">
                        <div className="bg-white p-6 rounded-[4px] border border-border shadow-sm">
                            <h3 className="font-bold text-textDark mb-4 flex items-center gap-2 pb-3 border-b border-[#e4e5e7]">
                                <Info size={18} className="text-primary" /> Proposal Tips
                            </h3>
                            <ul className="space-y-4 text-sm text-[#404145]">
                                <li className="flex items-start gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-textDark mt-2 shrink-0"></div>
                                    <p>Tailor your cover letter to the specific job description.</p>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-textDark mt-2 shrink-0"></div>
                                    <p>Mention similar projects you have successfully completed in the past.</p>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-textDark mt-2 shrink-0"></div>
                                    <p>Be clear about exactly what you will deliver and when.</p>
                                </li>
                                <li className="flex items-start gap-3">
                                    <div className="w-1.5 h-1.5 rounded-full bg-textDark mt-2 shrink-0"></div>
                                    <p>Attach a targeted PDF portfolio showcasing your relevant skills.</p>
                                </li>
                            </ul>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default SubmitProposal;
