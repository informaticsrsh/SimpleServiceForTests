import { apiRequest } from './apiClient.js';

export async function login(username, password) {
    return await apiRequest('/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
    });
}
