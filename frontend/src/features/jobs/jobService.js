import api from '../../api/axios';
import { isMockUser } from '../../utils/mockUtils';

const INITIAL_MOCK_JOBS = [
    {
        id: 'mock-job-1',
        title: 'Modern React Portfolio for Freelancer',
        description: 'I need a sleek, glassmorphism-style portfolio to showcase my React projects. Must be responsive and include micro-animations.',
        budget: 450,
        category: 'Web Development',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: 'mock-job-2',
        title: 'Python Backend with FastAPI',
        description: 'Need a fast API for a data processing pipeline. High performance is key.',
        budget: 1200,
        category: 'Software Development',
        status: 'IN_PROGRESS',
        createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
        id: 'mock-job-3',
        title: 'UI/UX Design for Mobile App',
        description: 'Create a beautiful Figma design for a new e-commerce app.',
        budget: 800,
        category: 'UI/UX Design',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 43200000).toISOString(),
    },
    {
        id: 'mock-job-4',
        title: 'AI Chatbot Integration',
        description: 'Integrate OpenAI GPT-4 into our existing customer support platform.',
        budget: 2500,
        category: 'AI Services',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 259200000).toISOString(),
    },
    {
        id: 'mock-job-5',
        title: 'Technical Writing for API Docs',
        description: 'Write comprehensive documentation for a complex fintech API.',
        budget: 350,
        category: 'Writing',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 129600000).toISOString(),
    },
    {
        id: 'mock-job-6',
        title: 'Enterprise ERP System',
        description: 'Major development project for a global supply chain company.',
        budget: 15000,
        category: 'Software Development',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 604800000).toISOString(),
    },
    {
        id: 'mock-job-7',
        title: 'Social Media Management for Tech Brand',
        description: 'Manage Twitter and LinkedIn for a growing AI startup.',
        budget: 1200,
        category: 'Digital Marketing',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    },
    {
        id: 'mock-job-8',
        title: '3D Product Animation',
        description: 'Create a 30-second high-quality 3D render for a new smartwatch launch.',
        budget: 3500,
        category: 'Video & Animation',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    },
    {
        id: 'mock-job-9',
        title: 'Podcast Editing & Mastering',
        description: 'Weekly edit for a high-profile business podcast. 10 episodes total.',
        budget: 2000,
        category: 'Music & Audio',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
    {
        id: 'mock-job-10',
        title: 'Business Strategy Consulting',
        description: 'Need a consultant to help with our Q3/Q4 market entry strategy.',
        budget: 5000,
        category: 'Business',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    },
    {
        id: 'mock-job-11',
        title: 'E-commerce Data Analysis',
        description: 'Analyze customer behavior data to optimize conversion rates.',
        budget: 2500,
        category: 'Data Science',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    },
    {
        id: 'mock-job-12',
        title: 'Penetration Test for Web Platform',
        description: 'Full security audit and vulnerability assessment for a fintech app.',
        budget: 6000,
        category: 'Cybersecurity',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    },
    {
        id: 'mock-job-13',
        title: 'Mobile App UI/UX Redesign',
        description: 'Modernize the interface of our travel booking app. Focus on user flow and clean aesthetics.',
        budget: 2500,
        category: 'UI/UX Design',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
    },
    {
        id: 'mock-job-14',
        title: 'Professional Logo for SaaS Company',
        description: 'Minimalist, memorable logo for a new cloud security startup.',
        budget: 600,
        category: 'Logo Design',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    },
    {
        id: 'mock-job-15',
        title: 'Custom Illustrations for E-book',
        description: '15 hand-drawn style illustrations for a children\'s educational book.',
        budget: 1500,
        category: 'Illustration',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 15).toISOString(),
    },
    {
        id: 'mock-job-16',
        title: 'Unity 2D Platformer Development',
        description: 'Need a developer to help with character mechanics and level implementation.',
        budget: 4000,
        category: 'Game Development',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    },
    {
        id: 'mock-job-17',
        title: 'AWS Cloud Architecture Audit',
        description: 'Review our current AWS setup for cost optimization and security best practices.',
        budget: 3000,
        category: 'Cloud Computing',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    },
    {
        id: 'mock-job-18',
        title: 'CI/CD Pipeline Setup (GitHub Actions)',
        description: 'Automate our deployment process for a multi-service microservices architecture.',
        budget: 2200,
        category: 'DevOps',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    },
    {
        id: 'mock-job-19',
        title: 'Manual & Automated QA Testing',
        description: 'Full regression testing for a new healthcare management portal.',
        budget: 1800,
        category: 'Quality Assurance',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 10).toISOString(),
    },
    {
        id: 'mock-job-20',
        title: 'English to Spanish Translation',
        description: 'Translate a 50-page technical manual for a new hardware product.',
        budget: 900,
        category: 'Translation',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    },
    {
        id: 'mock-job-21',
        title: 'Legal Contract Review',
        description: 'Review our standard freelance agreement and NDAs for international compliance.',
        budget: 1200,
        category: 'Legal Consulting',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    },
    {
        id: 'mock-job-22',
        title: 'Outbound Sales Specialist',
        description: 'Setting appointments and generating leads for a B2B SaaS platform.',
        budget: 2500,
        category: 'Sales',
        status: 'OPEN',
        createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    }
];

const getMockJobs = () => {
    const stored = localStorage.getItem('mock_jobs');
    if (stored) return JSON.parse(stored);
    localStorage.setItem('mock_jobs', JSON.stringify(INITIAL_MOCK_JOBS));
    return INITIAL_MOCK_JOBS;
};

const getProposalCounts = () => {
    const stored = localStorage.getItem('mock_proposals');
    if (!stored) return {};
    const proposals = JSON.parse(stored);
    const counts = {};
    proposals.forEach(p => {
        counts[p.jobId] = (counts[p.jobId] || 0) + 1;
    });
    return counts;
};

const decorateJobs = (jobs) => {
    if (!Array.isArray(jobs)) return [];
    const counts = getProposalCounts();
    return jobs.map(j => ({
        ...j,
        proposalCount: counts[j.id] || 0
    }));
};

const getPublicJobs = async () => {
    const mockJobs = getMockJobs();
    // For public jobs, we show all OPEN mock jobs to freelancers
    if (isMockUser()) {
        const openJobs = mockJobs.filter(j => j.status === 'OPEN');
        return decorateJobs(openJobs);
    }
    try {
        const response = await api.get('/jobs/public');
        return decorateJobs(response.data);
    } catch (error) {
        console.warn('Public jobs API failed, falling back to mock data:', error.message);
        return decorateJobs(mockJobs.filter(j => j.status === 'OPEN'));
    }
};

const getJobById = async (id) => {
    const mockJobs = getMockJobs();
    if (isMockUser() && id.startsWith('mock-job')) {
        const job = mockJobs.find(j => j.id === id) || mockJobs[0];
        return decorateJobs([job])[0];
    }
    try {
        const response = await api.get(`/jobs/public/${id}`);
        return decorateJobs([response.data])[0];
    } catch (error) {
        if (id.startsWith('mock-job')) {
            const job = mockJobs.find(j => j.id === id) || mockJobs[0];
            return decorateJobs([job])[0];
        }
        throw error;
    }
};

const createJob = async (jobData) => {
    if (isMockUser()) {
        const jobs = getMockJobs();
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;

        const newJob = {
            ...jobData,
            id: `mock-job-${Date.now()}`,
            clientId: user?.id || 'mock-client-1',
            status: 'OPEN',
            createdAt: new Date().toISOString(),
        };
        jobs.unshift(newJob); // New jobs at the top
        localStorage.setItem('mock_jobs', JSON.stringify(jobs));
        return newJob;
    }
    const response = await api.post('/jobs', jobData);
    return response.data;
};

const getClientJobs = async () => {
    const mockJobs = getMockJobs();
    if (isMockUser()) {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        // If it's a mock user, we filter mock jobs by their ID
        // (In the very first run, mock-job-1 etc might not have clientId, so we show them for demo)
        const myJobs = mockJobs.filter(j => !j.clientId || j.clientId === user?.id);
        return decorateJobs(myJobs);
    }
    const response = await api.get('/jobs/client');
    return decorateJobs(response.data);
};

const updateJob = async (id, jobData) => {
    if (isMockUser() && id.startsWith('mock-job')) {
        const jobs = getMockJobs();
        const updatedJobs = jobs.map(j => j.id === id ? { ...j, ...jobData, updatedAt: new Date().toISOString() } : j);
        localStorage.setItem('mock_jobs', JSON.stringify(updatedJobs));
        return updatedJobs.find(j => j.id === id);
    }
    const response = await api.put(`/jobs/${id}`, jobData);
    return response.data;
};

const deleteJob = async (id) => {
    if (isMockUser() && id.startsWith('mock-job')) {
        const jobs = getMockJobs();
        const updatedJobs = jobs.filter(j => j.id !== id);
        localStorage.setItem('mock_jobs', JSON.stringify(updatedJobs));
        return id;
    }
    const response = await api.delete(`/jobs/${id}`);
    return response.data;
};

const jobService = {
    getPublicJobs,
    getJobById,
    createJob,
    getClientJobs,
    updateJob,
    deleteJob,
};

export default jobService;
