import { apiRequest } from './apiClient.js';

export async function getGroups() {
    return await apiRequest('/admin/groups');
}

export async function createGroup(name) {
    return await apiRequest('/admin/groups', {
        method: 'POST',
        body: JSON.stringify({ name })
    });
}

export async function deleteGroup(groupId) {
    return await apiRequest(`/admin/groups/${groupId}`, {
        method: 'DELETE'
    });
}

export async function addStudentToGroup(groupId, username) {
    return await apiRequest(`/admin/groups/${groupId}/students`, {
        method: 'POST',
        body: JSON.stringify({ username })
    });
}

export async function removeStudentFromGroup(groupId, username) {
    return await apiRequest(`/admin/groups/${groupId}/students/${username}`, {
        method: 'DELETE'
    });
}

export async function addTopicToGroup(groupId, topicId) {
    return await apiRequest(`/admin/groups/${groupId}/topics`, {
        method: 'POST',
        body: JSON.stringify({ topic_id: topicId })
    });
}

export async function removeTopicFromGroup(groupId, topicId) {
    return await apiRequest(`/admin/groups/${groupId}/topics/${topicId}`, {
        method: 'DELETE'
    });
}
