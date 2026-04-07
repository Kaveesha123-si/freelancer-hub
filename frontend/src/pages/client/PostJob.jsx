import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { createJob } from '../../features/jobs/jobSlice';
import { UploadCloud } from 'lucide-react';

const PostJob = () => {
    const { user } = useSelector((state) => state.auth);
    const { isLoading, isError, message } = useSelector((state) => state.jobs);
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        title: '',
        category: 'Graphics & Design',
        description: '',
        skills: '',
        budget: '',
        deadline: '',
        experienceLevel: 'Entry Level',
        attachment: null,
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const jobPayload = {
            title: formData.title,
            category: formData.category,
            description: formData.description,
            requiredSkills: formData.skills.split(',').map(s => s.trim()).filter(Boolean),
            budget: parseFloat(formData.budget),
            deadline: formData.deadline ? new Date(formData.deadline).toISOString() : null,
            experienceLevel: formData.experienceLevel,
        };

        const result = await dispatch(createJob(jobPayload));
        if (!result.error) {
            // After posting, show recommendations/best freelancers for this job
            navigate(`/client/job/${result.payload.id}/recommendations`);
        }
    };

    return (
        <div className="w-full bg-[#f9f9f9] min-h-screen py-10">
            <div className="max-w-3xl mx-auto">
                <div className="mb-8 px-4 sm:px-0">
                    <h1 className="text-3xl font-bold text-textDark mb-2 tracking-tight">Create a New Job / Gig Requirement</h1>
                    <p className="text-[#62646a]">Describe what you need done and get custom proposals from top freelancers.</p>
                </div>

                <div className="bg-white p-8 rounded-[4px] border border-border shadow-sm border-t-4 border-t-primary">
                    <form onSubmit={handleSubmit} className="space-y-10">

                        {isError && (
                            <div className="bg-red-50 border border-danger text-danger p-4 rounded-[4px] text-sm font-semibold">
                                Error posting job: {message}
                            </div>
                        )}

                        {/* Basic Info */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-textDark border-b border-border pb-3">1. Basic Information</h2>

                            <div>
                                <label className="block text-textDark font-bold mb-2">Project Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. Design a modern logo for my tech startup"
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <select
                                        name="category"
                                        value={formData.category}
                                        onChange={handleChange}
                                        className="input-field bg-white"
                                    >
                                        <option>Web Development</option>
                                        <option>Mobile Apps</option>
                                        <option>Software Development</option>
                                        <option>AI Services</option>
                                        <option>UI/UX Design</option>
                                        <option>Design</option>
                                        <option>Logo Design</option>
                                        <option>Illustration</option>
                                        <option>Digital Marketing</option>
                                        <option>Writing</option>
                                        <option>Video & Animation</option>
                                        <option>Music & Audio</option>
                                        <option>Business</option>
                                        <option>Data Science</option>
                                        <option>Cybersecurity</option>
                                        <option>Game Development</option>
                                        <option>Cloud Computing</option>
                                        <option>DevOps</option>
                                        <option>Quality Assurance</option>
                                        <option>Translation</option>
                                        <option>Legal Consulting</option>
                                        <option>Sales</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-textDark font-bold mb-2">Experience Level Needed</label>
                                    <select
                                        name="experienceLevel"
                                        value={formData.experienceLevel}
                                        onChange={handleChange}
                                        className="input-field bg-white"
                                    >
                                        <option>Entry Level</option>
                                        <option>Intermediate</option>
                                        <option>Expert</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Details */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-textDark border-b border-border pb-3">2. Project Details</h2>

                            <div>
                                <label className="block text-textDark font-bold mb-2">Description</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="input-field min-h-[150px] resize-y"
                                    placeholder="Describe the scope of work, timeline, and any specific requirements..."
                                    required
                                ></textarea>
                            </div>

                            <div>
                                <label className="block text-textDark font-bold mb-2">Required Skills (Comma separated)</label>
                                <input
                                    type="text"
                                    name="skills"
                                    value={formData.skills}
                                    onChange={handleChange}
                                    className="input-field"
                                    placeholder="e.g. React, Node.js, Tailwind CSS"
                                />
                            </div>


                        </div>

                        {/* Budget & Timeline */}
                        <div className="space-y-6">
                            <h2 className="text-2xl font-bold text-textDark border-b border-border pb-3">3. Budget & Timeline</h2>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-textDark font-bold mb-2">Fixed Budget ($)</label>
                                    <div className="relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-textDark font-bold">$</span>
                                        <input
                                            type="number"
                                            name="budget"
                                            value={formData.budget}
                                            onChange={handleChange}
                                            className="input-field pl-10"
                                            placeholder="500"
                                            required
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-textDark font-bold mb-2">Deadline</label>
                                    <input
                                        type="date"
                                        name="deadline"
                                        value={formData.deadline}
                                        onChange={handleChange}
                                        className="input-field"
                                        required
                                    />
                                </div>
                            </div>

                            {/* AI Callout */}
                            <div className="bg-[#eaf6f0] border border-[#19a463]/30 p-5 rounded-[4px] flex gap-4 mt-8">
                                <span className="text-2xl">🤖</span>
                                <div>
                                    <h4 className="text-[#003912] font-bold text-sm">AI Budget Prediction Active</h4>
                                    <p className="text-[#003912] text-sm mt-1">Based on previous "React" projects, jobs with a budget of <strong>$1,200</strong> receive 40% more proposals from Expert freelancers.</p>
                                </div>
                            </div>
                        </div>

                        <div className="pt-6 border-t border-border flex justify-end gap-4">
                            <button type="button" onClick={() => navigate(-1)} className="bg-white border border-[#c5c6c9] text-textDark font-bold hover:bg-[#f5f5f5] transition-colors px-6 py-3 rounded-[4px]">
                                Cancel
                            </button>
                            <button type="submit" className="bg-primary hover:bg-primaryHover text-white font-bold rounded-[4px] px-8 py-3 transition-colors" disabled={isLoading}>
                                {isLoading ? 'Posting...' : 'Post Job Now'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default PostJob;
