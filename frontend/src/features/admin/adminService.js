import axios from 'axios'
import { isMockUser } from '../../utils/mockUtils'

const API_URL = '/api/admin/'

// Get all users
const getAllUsers = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    }

    const response = await axios.get(API_URL + 'users', config)
    return response.data
}

// Get all freelancers
const getAllFreelancers = async (token) => {
    if (isMockUser()) {
        return [
            { id: 'f_1', firstName: 'Supun', lastName: 'Kalhara', email: 'supun@gmail.com', role: 'ROLE_FREELANCER', isActive: true, createdAt: '2024-03-01T10:00:00Z' },
            { id: 'f_2', firstName: 'Kasun', lastName: 'Perera', email: 'kasun@gmail.com', role: 'ROLE_FREELANCER', isActive: true, createdAt: '2024-03-05T12:00:00Z' },
            { id: 'f_3', firstName: 'Amara', lastName: 'Silva', email: 'amara@gmail.com', role: 'ROLE_FREELANCER', isActive: true, createdAt: '2024-03-12T08:30:00Z' },
            { id: 'f_4', firstName: 'Nuwan', lastName: 'Kumara', email: 'nuwan@gmail.com', role: 'ROLE_FREELANCER', isActive: false, createdAt: '2024-03-15T16:45:00Z' },
            { id: 'f_5', firstName: 'Dinusha', lastName: 'Liyanage', email: 'dinusha@gmail.com', role: 'ROLE_FREELANCER', isActive: true, createdAt: '2024-03-20T11:20:00Z' },
            { id: 'f_6', firstName: 'Sri', lastName: 'Lanka', email: 'srilanka@gmail.com', role: 'ROLE_FREELANCER', isActive: true, createdAt: '2024-03-30T10:00:00Z' }
        ];
    }
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    }

    const response = await axios.get(API_URL + 'freelancers', config)
    return response.data
}

// Get all clients
const getAllClients = async (token) => {
    if (isMockUser()) {
        return [
            { id: 'c_1', firstName: 'Saduni', lastName: 'Fernando', email: 'saduni@gmail.com', role: 'ROLE_CLIENT', isActive: true, createdAt: '2024-03-02T14:00:00Z' },
            { id: 'c_2', firstName: 'Nimal', lastName: 'Silva', email: 'nimal@gmail.com', role: 'ROLE_CLIENT', isActive: false, createdAt: '2024-03-10T09:00:00Z' },
            { id: 'c_3', firstName: 'Ruwan', lastName: 'Jayasooriya', email: 'ruwan@example.com', role: 'ROLE_CLIENT', isActive: true, createdAt: '2024-03-18T15:00:00Z' },
            { id: 'c_4', firstName: 'Kaveesha', lastName: 'De Silva', email: 'kaveesha@gmail.com', role: 'ROLE_CLIENT', isActive: true, createdAt: '2024-03-22T10:15:00Z' },
            { id: 'c_5', firstName: 'Brandon', lastName: 'Miller', email: 'bm@gmail.com', role: 'ROLE_CLIENT', isActive: true, createdAt: '2024-03-27T14:40:00Z' }
        ];
    }
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    }

    const response = await axios.get(API_URL + 'clients', config)
    return response.data
}

// Delete user
const deleteUser = async (id, token) => {
    if (isMockUser()) {
        return { message: 'User deleted successfully', id };
    }
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    }

    const response = await axios.delete(API_URL + 'users/' + id, config)
    return response.data
}

const adminService = {
    getAllUsers,
    getAllFreelancers,
    getAllClients,
    deleteUser,
}

export default adminService
