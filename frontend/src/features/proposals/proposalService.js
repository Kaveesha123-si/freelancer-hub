import api from '../../api/axios';
import { isMockUser } from '../../utils/mockUtils';

const getMockProposals = () => {
    const stored = localStorage.getItem('mock_proposals');
    if (stored) return JSON.parse(stored);

    const initial = [
        {
            id: 'mock-proposal-1',
            jobId: 'mock-job-1',
            freelancerId: 'f1',
            freelancerName: 'Kaveesha P.',
            coverLetter: 'I am a React expert with 5 years of experience. I can build your portfolio in 3 days.',
            bidAmount: 430,
            yearsOfExperience: 5,
            status: 'PENDING',
            submittedAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
            id: 'mock-proposal-2',
            jobId: 'mock-job-1',
            freelancerId: 'f2',
            freelancerName: 'Sarah J.',
            coverLetter: 'I specialize in glassmorphism designs and premium web aesthetics.',
            bidAmount: 450,
            yearsOfExperience: 4,
            status: 'PENDING',
            submittedAt: new Date(Date.now() - 7200000).toISOString(),
        },
        {
            id: 'mock-p-6-1',
            jobId: 'mock-job-6',
            freelancerId: 'f1',
            freelancerName: 'Kaveesha P.',
            coverLetter: 'I have extensive experience with React and Tailwind CSS. I would love to work on your project!',
            bidAmount: 500,
            yearsOfExperience: 6,
            estimatedDuration: '5 days',
            status: 'PENDING',
            submittedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        },
        {
            id: 'mock-p-6-2',
            jobId: 'mock-job-6',
            freelancerId: 'f4',
            freelancerName: 'Ayesha W.',
            coverLetter: 'As an AI/ML specialist, I can help you integrate the latest OpenAI models into your application.',
            bidAmount: 1200,
            yearsOfExperience: 5,
            estimatedDuration: '10 days',
            status: 'PENDING',
            submittedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        }
    ];
    localStorage.setItem('mock_proposals', JSON.stringify(initial));
    return initial;
};

const submitProposal = async (proposalData) => {
    if (isMockUser()) {
        const props = getMockProposals();
        // For mock users, we simulate the freelancer context if not provided
        const newProp = {
            ...proposalData,
            id: `mock-p-${Date.now()}`,
            freelancerId: proposalData.freelancerId || 'f1', // Default mock freelancer
            status: 'PENDING',
            submittedAt: new Date().toISOString()
        };
        props.push(newProp);
        localStorage.setItem('mock_proposals', JSON.stringify(props));
        return newProp;
    }
    const response = await api.post('/proposals', proposalData);
    return response.data;
};

const getProposalsForJob = async (jobId) => {
    if (isMockUser()) {
        return getMockProposals().filter(p => p.jobId === jobId);
    }
    const response = await api.get(`/proposals/job/${jobId}`);
    return response.data;
};

const getMyProposals = async () => {
    if (isMockUser()) return getMockProposals(); // Normally filter by current user, but for demo show all
    const response = await api.get('/proposals/my');
    return response.data;
};

import contractService from '../contracts/contractService';

const acceptProposal = async (id) => {
    if (isMockUser()) {
        const props = getMockProposals();
        const proposal = props.find(p => p.id === id);
        if (!proposal) throw new Error('Proposal not found');

        const updated = props.map(p => p.id === id ? { ...p, status: 'ACCEPTED' } : p);
        localStorage.setItem('mock_proposals', JSON.stringify(updated));

        // Auto-create contract in mock
        await contractService.createContract({
            jobId: proposal.jobId,
            jobTitle: proposal.jobTitle || 'Custom Project',
            clientId: 'mock-client-1',
            freelancerId: proposal.freelancerId,
            freelancerName: proposal.freelancerName,
            agreedBudget: proposal.bidAmount,
            proposalId: id
        });

        return updated.find(p => p.id === id);
    }
    const response = await api.put(`/proposals/${id}/accept`);
    return response.data;
};

const rejectProposal = async (id) => {
    if (isMockUser()) {
        const props = getMockProposals();
        const updated = props.map(p => p.id === id ? { ...p, status: 'REJECTED' } : p);
        localStorage.setItem('mock_proposals', JSON.stringify(updated));
        return updated.find(p => p.id === id);
    }
    const response = await api.put(`/proposals/${id}/reject`);
    return response.data;
};

const directHire = async (hireData) => {
    if (isMockUser()) {
        const props = getMockProposals();
        const existingIdx = props.findIndex(p => p.jobId === hireData.jobId && p.freelancerId === hireData.freelancerId);

        let hiredProp;
        if (existingIdx !== -1) {
            props[existingIdx].status = 'ACCEPTED';
            hiredProp = props[existingIdx];
        } else {
            hiredProp = {
                id: `mock-hire-${Date.now()}`,
                jobId: hireData.jobId,
                freelancerId: hireData.freelancerId,
                status: 'ACCEPTED',
                coverLetter: 'Direct hire from AI Recommendations',
                bidAmount: 0,
                createdAt: new Date().toISOString()
            };
            props.push(hiredProp);
        }
        localStorage.setItem('mock_proposals', JSON.stringify(props));
        return hiredProp;
    }
    const response = await api.post('/proposals/direct-hire', hireData);
    return response.data;
};

const cancelHire = async (cancelData) => {
    if (isMockUser()) {
        const props = getMockProposals();
        let updatedProp;
        const updated = props.map(p => {
            if (p.jobId === cancelData.jobId && p.freelancerId === cancelData.freelancerId) {
                updatedProp = { ...p, status: 'CANCELLED' };
                return updatedProp;
            }
            return p;
        });
        localStorage.setItem('mock_proposals', JSON.stringify(updated));
        return updatedProp || { success: true };
    }
    const response = await api.post('/proposals/cancel-hire', cancelData);
    return response.data;
};

const withdrawProposal = async (id) => {
    if (isMockUser()) {
        const props = getMockProposals();
        const updated = props.map(p => p.id === id ? { ...p, status: 'WITHDRAWN' } : p);
        localStorage.setItem('mock_proposals', JSON.stringify(updated));
        return updated.find(p => p.id === id);
    }
    const response = await api.put(`/proposals/${id}/withdraw`);
    return response.data;
};

const getMyProposalForJob = async (jobId) => {
    if (isMockUser()) {
        // Return first one found for this job for current mock context
        return getMockProposals().find(p => p.jobId === jobId);
    }
    try {
        const response = await api.get(`/proposals/job/${jobId}/my`);
        return response.data;
    } catch (error) {
        return null;
    }
};

const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
};

const deleteFile = async (fileUrl) => {
    const filename = fileUrl.split('/').pop();
    const response = await api.delete(`/files/${filename}`);
    return response.data;
};

const deleteProposal = async (id) => {
    if (isMockUser()) {
        const props = getMockProposals();
        const updated = props.filter(p => p.id !== id);
        localStorage.setItem('mock_proposals', JSON.stringify(updated));
        return id;
    }
    const response = await api.delete(`/proposals/${id}`);
    return response.data;
};

const proposalService = {
    submitProposal,
    getProposalsForJob,
    getMyProposals,
    getMyProposalForJob,
    acceptProposal,
    rejectProposal,
    uploadFile,
    deleteFile,
    directHire,
    cancelHire,
    withdrawProposal,
    deleteProposal,
};

export default proposalService;
