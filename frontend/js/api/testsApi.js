import { apiRequest } from './apiClient.js';

export async function getStudentTopics(username) {
    return await apiRequest(`/topics?username=${username}`);
}

export async function submitTest(username, testId, answers, tabSwitches = 0) {
    return await apiRequest('/submit', {
        method: 'POST',
        body: JSON.stringify({ 
            username, 
            test_id: testId,
            answers,
            tab_switches: tabSwitches
        })
    });
}

export async function getAdminTests() {
    return await apiRequest('/admin/tests');
}

export async function createTest(title, questions, timeLimit = 0, trackTabSwitches = false) {
    return await apiRequest('/admin/tests', {
        method: 'POST',
        body: JSON.stringify({ 
            title, 
            questions, 
            time_limit: timeLimit,
            track_tab_switches: trackTabSwitches
        })
    });
}

export async function deleteTest(testId) {
    return await apiRequest(`/admin/tests/${testId}`, {
        method: 'DELETE'
    });
}
