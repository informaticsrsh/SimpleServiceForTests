import { apiRequest } from './apiClient.js';

export async function getResults(username, role) {
    return await apiRequest(`/results?username=${username}&role=${role}`);
}

export async function getUsers() {
    return await apiRequest('/admin/users');
}
