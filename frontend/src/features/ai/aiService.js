import api from '../../api/axios';
import { isMockUser } from '../../utils/mockUtils';

const MOCK_RECOMMENDATIONS = [
    {
        freelancerId: 'f1',
        name: 'Kaveesha P.',
        role: 'Expert React Developer',
        matchPercentage: 98,
        confidence: 'High',
        rating: 4.9,
        completedJobs: 42,
        hourlyRate: 45,
        experienceYears: 6,
        reasons: ['Strong alignment with React & Tailwind requirements', 'Previous success in similar portfolio projects', 'Excellent communication rating'],
        matchedSkills: ['React', 'Tailwind CSS', 'JavaScript', 'Responsive Design'],
        missingSkills: ['Three.js'],
        avatar: 'https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'React/Next.js specialist with a focus on high-performance web apps.'
    },
    {
        freelancerId: 'f2',
        name: 'Sarah J.',
        role: 'UI/UX Designer',
        matchPercentage: 94,
        confidence: 'High',
        rating: 4.8,
        completedJobs: 28,
        hourlyRate: 35,
        experienceYears: 4,
        reasons: ['Exceptional portfolio in glassmorphism design', 'Highly creative approach to user interfaces'],
        matchedSkills: ['Figma', 'UI Design', 'UX Research', 'Glassmorphism'],
        missingSkills: ['Prototyping'],
        avatar: 'https://images.pexels.com/photos/1181682/pexels-photo-1181682.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Passionate about creating beautiful and functional interfaces.'
    },
    {
        freelancerId: 'f3',
        name: 'Michael C.',
        role: 'Full Stack Engineer',
        matchPercentage: 89,
        confidence: 'Medium',
        rating: 4.7,
        completedJobs: 35,
        hourlyRate: 55,
        experienceYears: 7,
        reasons: ['Strong backend background for integration', 'Reliable delivery history'],
        matchedSkills: ['Node.js', 'PostgreSQL', 'JavaScript'],
        missingSkills: ['DevOps'],
        avatar: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Experienced in Node.js, Python, and modern cloud infrastructure.'
    },
    {
        freelancerId: 'f4',
        name: 'Ayesha W.',
        role: 'AI/ML Specialist',
        matchPercentage: 95,
        confidence: 'High',
        rating: 5.0,
        completedJobs: 15,
        hourlyRate: 65,
        experienceYears: 5,
        reasons: ['Expertise in OpenAI API and LangChain', 'Strong research background'],
        matchedSkills: ['Python', 'AI/ML', 'NLP', 'TensorFlow'],
        missingSkills: ['Frontend'],
        avatar: 'https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Building the future of intelligent systems through AI.'
    },
    {
        freelancerId: 'f5',
        name: 'David K.',
        role: 'Senior Web Developer',
        matchPercentage: 82,
        confidence: 'Medium',
        rating: 4.6,
        completedJobs: 50,
        hourlyRate: 40,
        experienceYears: 8,
        reasons: ['Extensive experience with enterprise web apps', 'Proven ability to lead teams'],
        matchedSkills: ['Vue.js', 'PHP', 'Laravel', 'MySQL'],
        missingSkills: ['React'],
        avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Focused on reliable, scalable web solutions for business.'
    },
    {
        freelancerId: 'f6',
        name: 'Priya S.',
        role: 'Cloud Architect',
        matchPercentage: 78,
        confidence: 'Medium',
        rating: 4.5,
        completedJobs: 22,
        hourlyRate: 75,
        experienceYears: 10,
        reasons: ['Deep knowledge of AWS and serverless architecture', 'Excellent system design skills'],
        matchedSkills: ['AWS', 'Docker', 'Kubernetes', 'Terraform'],
        missingSkills: ['UI Design'],
        avatar: 'https://images.pexels.com/photos/1181424/pexels-photo-1181424.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Architecting secure and efficient cloud infrastructures.'
    },
    {
        freelancerId: 'f7',
        name: 'John D.',
        role: 'DevOps Engineer',
        matchPercentage: 91,
        confidence: 'High',
        rating: 4.9,
        completedJobs: 60,
        hourlyRate: 60,
        experienceYears: 9,
        reasons: ['Expert in CI/CD pipelines and automation', 'Strong security focus'],
        matchedSkills: ['Jenkins', 'Terraform', 'Linux', 'Security'],
        missingSkills: ['Frontend'],
        avatar: 'https://images.pexels.com/photos/2182970/pexels-photo-2182970.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Streamlining development through industrial-grade automation.'
    },
    {
        freelancerId: 'f8',
        name: 'Elena R.',
        role: 'Creative Director',
        matchPercentage: 85,
        confidence: 'High',
        rating: 5.0,
        completedJobs: 12,
        hourlyRate: 90,
        experienceYears: 12,
        reasons: ['Award-winning design philosophy', 'Focus on brand identity and storytelling'],
        matchedSkills: ['Branding', 'Art Direction', 'Typography'],
        missingSkills: ['Code'],
        avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Transforming brands through meaningful visual narratives.'
    },
    {
        freelancerId: 'f9',
        name: 'Saman K.',
        role: 'Mobile Team Lead',
        matchPercentage: 93,
        confidence: 'High',
        rating: 4.8,
        completedJobs: 45,
        hourlyRate: 50,
        experienceYears: 7,
        reasons: ['Expert in Flutter and React Native cross-platform apps', 'Strong local performance record'],
        matchedSkills: ['Flutter', 'Dart', 'React Native', 'Firebase'],
        missingSkills: ['Desktop App Development'],
        avatar: 'https://images.pexels.com/photos/2102416/pexels-photo-2102416.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Building smooth and responsive mobile experiences for iOS and Android.'
    },
    {
        freelancerId: 'f10',
        name: 'Nimali F.',
        role: 'Content Strategist',
        matchPercentage: 87,
        confidence: 'Medium',
        rating: 4.7,
        completedJobs: 31,
        hourlyRate: 30,
        experienceYears: 5,
        reasons: ['SEO-driven content creation', 'Excellent storytelling from a local perspective'],
        matchedSkills: ['SEO', 'Copywriting', 'Content Strategy'],
        missingSkills: ['Design'],
        avatar: 'https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=150',
        bio: 'Crafting words that engage readers and rank high on search engines.'
    }
];

const MOCK_PREDICTIONS = {
    successProbability: 92,
    factors: [
        { name: 'Freelancer Experience', impact: 'High', score: 95 },
        { name: 'Communication History', impact: 'Medium', score: 88 },
        { name: 'Project Complexity', impact: 'Neutral', score: 70 }
    ],
    risks: ['Strict Deadline', 'Technical Debt']
};

const getRecommendations = async (jobId) => {
    // If it's a mock jobId, handle locally to avoid "Job not found" in backend
    if (String(jobId).startsWith('mock-')) {
        const seedValue = jobId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const shuffled = [...MOCK_RECOMMENDATIONS].sort((a, b) => {
            const valA = (a.freelancerId.charCodeAt(1) || 0) + seedValue;
            const valB = (b.freelancerId.charCodeAt(1) || 0) + seedValue;
            return (valA % 13) - (valB % 13);
        });
        const count = 6 + (seedValue % 5);
        return { recommendations: shuffled.slice(0, count) };
    }
    const response = await api.get(`/ai/recommendations/${jobId}`);
    return response.data;
};

const predictSuccess = async (contractId) => {
    if (String(contractId).startsWith('mock-')) {
        const seed = contractId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return {
            ...MOCK_PREDICTIONS,
            successProbability: 75 + (seed % 20)
        };
    }
    const response = await api.get(`/ai/predict-success/${contractId}`);
    return response.data;
};

const predictBudget = async (jobId) => {
    const response = await api.get(`/ai/predict-budget/${jobId}`);
    return response.data;
};

const predictProposal = async (proposalId) => {
    if (String(proposalId).startsWith('mock-')) {
        const seed = proposalId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        return {
            ...MOCK_PREDICTIONS,
            successProbability: 80 + (seed % 19)
        };
    }
    const response = await api.get(`/ai/predict-proposal/${proposalId}`);
    return response.data;
};

const getJobInsights = async (jobId) => {
    if (String(jobId).startsWith('mock-')) {
        const seed = jobId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const successChance = 65 + (seed % 31); // 65-96%
        const minBudget = 300 + (seed % 400);
        const maxBudget = minBudget + 150 + (seed % 250);
        const currentBudget = minBudget + (seed % 100);

        return {
            successChance,
            riskLevel: successChance > 85 ? 'Low' : (successChance > 70 ? 'Medium' : 'High'),
            predictedMinBudget: minBudget,
            predictedMaxBudget: maxBudget,
            currentBudget: currentBudget,
            budgetGap: Math.max(0, minBudget - currentBudget),
            improvementTips: [
                `Increase budget by $${20 + (seed % 80)} to attract more experts`,
                'Add specific technical stack requirements to improve matching',
                'Your project description is clear and attracts top talent'
            ]
        };
    }
    const response = await api.get(`/ai/job-insights/${jobId}`);
    return response.data;
};

const getFeaturedFreelancers = async () => {
    if (isMockUser()) {
        return { recommendations: MOCK_RECOMMENDATIONS.slice(0, 6) };
    }
    const response = await api.get('/ai/featured-freelancers');
    return response.data;
};

const getPredictMatch = async (jobId, freelancerProfileId) => {
    const response = await api.get(`/ai/predict-match/${jobId}/${freelancerProfileId}`);
    return response.data;
};

const aiService = {
    getRecommendations,
    predictSuccess,
    predictBudget,
    getJobInsights,
    getFeaturedFreelancers,
    getPredictMatch,
    predictProposal,
};

export default aiService;
