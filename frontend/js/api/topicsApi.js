import { apiRequest } from './apiClient.js';

export async function getTopics() {
    return await apiRequest('/admin/topics');
}

export async function createTopic(name, description = '') {
    return await apiRequest('/admin/topics', {
        method: 'POST',
        body: JSON.stringify({ name, description })
    });
}

export async function deleteTopic(topicId) {
    return await apiRequest(`/admin/topics/${topicId}`, {
        method: 'DELETE'
    });
}

export async function addTestToTopic(topicId, testId) {
    return await apiRequest(`/admin/topics/${topicId}/tests`, {
        method: 'POST',
        body: JSON.stringify({ test_id: testId })
    });
}

export async function removeTestFromTopic(topicId, testId) {
    return await apiRequest(`/admin/topics/${topicId}/tests/${testId}`, {
        method: 'DELETE'
    });
}
