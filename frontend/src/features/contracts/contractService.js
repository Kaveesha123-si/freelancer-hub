import api from '../../api/axios';
import { isMockUser } from '../../utils/mockUtils';

const getMockContracts = () => {
    const stored = localStorage.getItem('mock_contracts');
    if (stored) return JSON.parse(stored);

    const initial = [
        {
            id: 'mock-con-1',
            jobId: 'mock-job-2',
            jobTitle: 'Python Backend with FastAPI',
            clientId: 'mock-client-1',
            freelancerId: 'f1',
            freelancerName: 'Kaveesha P.',
            status: 'IN_PROGRESS',
            agreedBudget: 1200,
            startDate: new Date(Date.now() - 259200000).toISOString(),
            createdAt: new Date(Date.now() - 345600000).toISOString(),
            situationUpdates: [
                {
                    status: 'STARTED',
                    message: 'Project initialized and repo shared.',
                    updatedAt: new Date(Date.now() - 250000000).toISOString()
                }
            ]
        }
    ];
    localStorage.setItem('mock_contracts', JSON.stringify(initial));
    return initial;
};

const getFreelancerContracts = async () => {
    if (isMockUser()) {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        return getMockContracts().filter(c => c.freelancerId === user?.id || c.freelancerId === 'f1');
    }
    const response = await api.get('/contracts/freelancer');
    return response.data;
};

const getClientContracts = async () => {
    if (isMockUser()) {
        const userStr = localStorage.getItem('user');
        const user = userStr ? JSON.parse(userStr) : null;
        return getMockContracts().filter(c => c.clientId === user?.id || c.clientId === 'mock-client-1');
    }
    const response = await api.get('/contracts/client');
    return response.data;
};

const getContractById = async (id) => {
    if (isMockUser() && id.startsWith('mock')) {
        return getMockContracts().find(c => c.id === id);
    }
    const response = await api.get(`/contracts/${id}`);
    return response.data;
};

const updateContractStatus = async (id, status) => {
    if (isMockUser() && id.startsWith('mock')) {
        const contracts = getMockContracts();
        const index = contracts.findIndex(c => c.id === id);
        if (index !== -1) {
            contracts[index].status = status;
            if (status === 'COMPLETED') {
                contracts[index].endDate = new Date().toISOString();
            }
            localStorage.setItem('mock_contracts', JSON.stringify(contracts));
            return contracts[index];
        }
    }
    const response = await api.put(`/contracts/${id}/status`, { status });
    return response.data;
};

const addSituationUpdate = async (id, status, message) => {
    if (isMockUser() && id.startsWith('mock')) {
        const contracts = getMockContracts();
        const index = contracts.findIndex(c => c.id === id);
        if (index !== -1) {
            const update = {
                status,
                message,
                updatedAt: new Date().toISOString()
            };
            if (!contracts[index].situationUpdates) {
                contracts[index].situationUpdates = [];
            }
            contracts[index].situationUpdates.push(update);
            contracts[index].status = status;
            localStorage.setItem('mock_contracts', JSON.stringify(contracts));
            return contracts[index];
        }
        throw new Error('Mock contract not found');
    }

    // Safety check: if ID starts with mock but we are not in mock mode or not found, don't hit API
    if (id.startsWith('mock')) {
        throw new Error('Accessing mock contract in non-mock context or contract missing');
    }

    const response = await api.post(`/contracts/${id}/situation-updates`, { status, message });
    return response.data;
};

const createContract = async (contractData) => {
    if (isMockUser()) {
        const contracts = getMockContracts();
        const newContract = {
            id: `mock-con-${Date.now()}`,
            ...contractData,
            status: 'ACTIVE',
            startDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            situationUpdates: []
        };
        contracts.unshift(newContract);
        localStorage.setItem('mock_contracts', JSON.stringify(contracts));
        return newContract;
    }
    const response = await api.post('/contracts', contractData); // Generic create
    return response.data;
};

const createDirectContract = async (contractData) => {
    if (isMockUser()) {
        const contracts = getMockContracts();
        const newContract = {
            id: `mock-con-${Date.now()}`,
            ...contractData,
            status: 'ACTIVE',
            startDate: new Date().toISOString(),
            createdAt: new Date().toISOString(),
            situationUpdates: []
        };
        contracts.unshift(newContract);
        localStorage.setItem('mock_contracts', JSON.stringify(contracts));
        return newContract;
    }
    const response = await api.post('/contracts/direct', contractData);
    return response.data;
};

const contractService = {
    getFreelancerContracts,
    getClientContracts,
    getContractById,
    updateContractStatus,
    addSituationUpdate,
    createContract,
    createDirectContract
};
export default contractService;
