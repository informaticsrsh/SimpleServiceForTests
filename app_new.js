const API_URL = 'http://localhost:5000/api';

// === UTILITY CLASSES ===
class Timer {
    constructor(minutes, onExpire) {
        this.timeRemaining = minutes * 60;
        this.onExpire = onExpire;
        this.interval = null;
    }

    start() {
        const display = document.getElementById('timerDisplay');
        display.classList.remove('hidden');
        this.updateDisplay();
        
        this.interval = setInterval(() => {
            this.timeRemaining--;
            this.updateDisplay();
            
            if (this.timeRemaining <= 60) {
                display.classList.add('warning');
            }
            
            if (this.timeRemaining <= 0) {
                this.stop();
                if (this.onExpire) this.onExpire();
            }
        }, 1000);
    }

    stop() {
        if (this.interval) {
            clearInterval(this.interval);
            this.interval = null;
        }
        const display = document.getElementById('timerDisplay');
        display.classList.add('hidden');
        display.classList.remove('warning');
    }

    updateDisplay() {
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        document.getElementById('timerDisplay').textContent = 
            `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }
}

class TabTracker {
    constructor() {
        this.count = 0;
        this.isTracking = false;
    }

    start() {
        this.isTracking = true;
        this.count = 0;
        
        const display = document.getElementById('tabSwitchCounter');
        display.classList.remove('hidden');
        this.updateDisplay();
        
        window.addEventListener('blur', () => this.handleSwitch());
        window.addEventListener('visibilitychange', () => {
            if (document.hidden) this.handleSwitch();
        });
    }

    stop() {
        this.isTracking = false;
        window.removeEventListener('blur', () => this.handleSwitch());
        window.removeEventListener('visibilitychange', () => this.handleSwitch());
        
        document.getElementById('tabSwitchCounter').classList.add('hidden');
    }

    handleSwitch() {
        if (this.isTracking) {
            this.count++;
            this.updateDisplay();
        }
    }

    updateDisplay() {
        const display = document.getElementById('tabSwitchCounter');
        display.textContent = `Покидань: ${this.count}`;
        if (this.count > 0) display.classList.add('warning');
    }

    getCount() {
        return this.count;
    }

    reset() {
        this.count = 0;
        this.updateDisplay();
    }
}

// === API CLIENT ===
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options
    });
    return await response.json();
}

// === STATE ===
const state = {
    currentUser: null,
    currentRole: null,
    topics: [],
    tests: [],
    groups: [],
    users: [],
    currentTestId: null,
    currentGroupId: null,
    currentTopicId: null,
    questionCounter: 0,
    timer: null,
    tabTracker: new TabTracker()
};

// === LOGIN ===
async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const data = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ username, password })
        });
        
        if (data.success) {
            state.currentUser = data.username;
            state.currentRole = data.role;
            
            document.getElementById('loginScreen').classList.add('hidden');
            
            if (data.role === 'admin') {
                await loadAdminPanel();
            } else {
                await loadStudentPanel();
            }
        } else {
            document.getElementById('loginError').textContent = data.message;
            document.getElementById('loginError').classList.remove('hidden');
        }
    } catch (error) {
        document.getElementById('loginError').textContent = 'Помилка з\'єднання';
        document.getElementById('loginError').classList.remove('hidden');
    }
}

// === STUDENT ===
async function loadStudentPanel() {
    state.topics = await apiRequest(`/topics?username=${state.currentUser}`);
    renderStudentTopics();
    document.getElementById('studentScreen').classList.remove('hidden');
}

function renderStudentTopics() {
    const topicsDiv = document.getElementById('topicsList');
    topicsDiv.innerHTML = '';
    
    if (state.topics.length === 0) {
        topicsDiv.innerHTML = '<p>Немає доступних тем</p>';
        return;
    }
    
    state.topics.forEach(topic => {
        const topicDiv = document.createElement('div');
        topicDiv.className = 'topic-section';
        topicDiv.innerHTML = `
            <h2>${topic.name}</h2>
            <p>${topic.description}</p>
            <div style="margin-top: 15px;">
                ${topic.tests.map(test => `
                    <div class="test-item" onclick="startTest(${test.id})">
                        <strong>${test.title}</strong>
                        <p style="color: #666; font-size: 14px; margin-top: 5px;">
                            Питань: ${test.questions.length}
                            ${test.time_limit ? ` • Час: ${test.time_limit} хв` : ''}
                            ${test.track_tab_switches ? ' • 🔍 Відстежується активність' : ''}
                        </p>
                    </div>
                `).join('')}
            </div>
        `;
        topicsDiv.appendChild(topicDiv);
    });
}

function startTest(testId) {
    state.currentTestId = testId;
    
    let test = null;
    for (let topic of state.topics) {
        test = topic.tests.find(t => t.id === testId);
        if (test) break;
    }
    
    if (!test) return;
    
    document.getElementById('testTitle').textContent = test.title;
    document.getElementById('studentScreen').classList.add('hidden');
    
    const questionsDiv = document.getElementById('questions');
    questionsDiv.innerHTML = '';
    
    test.questions.forEach((q, index) => {
        const questionDiv = document.createElement('div');
        questionDiv.className = 'question';
        questionDiv.innerHTML = `
            <h3>${index + 1}. ${q.question}</h3>
            ${q.options.map((option, optIndex) => `
                <label class="option">
                    <input type="radio" name="question${q.id}" value="${optIndex}">
                    ${option}
                </label>
            `).join('')}
        `;
        questionsDiv.appendChild(questionDiv);
    });
    
    if (test.time_limit && test.time_limit > 0) {
        state.timer = new Timer(test.time_limit, () => {
            alert('Час вийшов!');
            submitTest();
        });
        state.timer.start();
    }
    
    if (test.track_tab_switches) {
        state.tabTracker.start();
    }
    
    document.getElementById('testScreen').classList.remove('hidden');
}

async function submitTest() {
    if (state.timer) state.timer.stop();
    state.tabTracker.stop();
    
    let test = null;
    for (let topic of state.topics) {
        test = topic.tests.find(t => t.id === state.currentTestId);
        if (test) break;
    }
    
    const answers = test.questions.map(q => {
        const selected = document.querySelector(`input[name="question${q.id}"]:checked`);
        return selected ? parseInt(selected.value) : -1;
    });
    
    const data = await apiRequest('/submit', {
        method: 'POST',
        body: JSON.stringify({ 
            username: state.currentUser, 
            test_id: state.currentTestId,
            answers,
            tab_switches: state.tabTracker.getCount()
        })
    });
    
    document.getElementById('testScreen').classList.add('hidden');
    document.getElementById('studentScore').textContent = `${data.score} / ${data.total}`;
    document.getElementById('resultScreen').classList.remove('hidden');
}

function backToTopics() {
    if (state.timer) state.timer.stop();
    state.tabTracker.stop();
    state.tabTracker.reset();
    
    document.getElementById('testScreen').classList.add('hidden');
    document.getElementById('resultScreen').classList.add('hidden');
    loadStudentPanel();
}

// === ADMIN ===
async function loadAdminPanel() {
    state.users = await apiRequest('/admin/users');
    
    await Promise.all([
        loadGroups(),
        loadAdminTopics(),
        loadAdminTests(),
        loadResults()
    ]);
    
    document.getElementById('adminScreen').classList.remove('hidden');
}

function switchTab(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    ['groupsTab', 'topicsTab', 'testsTab', 'resultsTab'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    
    document.getElementById(tab + 'Tab').classList.remove('hidden');
}

// === GROUPS ===
async function loadGroups() {
    state.groups = await apiRequest('/admin/groups');
    renderGroups();
}

function renderGroups() {
    const groupsDiv = document.getElementById('groupsList');
    groupsDiv.innerHTML = '';
    
    if (state.groups.length === 0) {
        groupsDiv.innerHTML = '<p>Немає створених груп</p>';
        return;
    }
    
    state.groups.forEach(group => {
        const groupCard = document.createElement('div');
        groupCard.className = 'card';
        groupCard.innerHTML = `
            <h3>${group.name}</h3>
            <p>Студентів: ${group.students.length}</p>
            <p>Тем: ${group.topics.length}</p>
            <button class="small" onclick="manageGroup(${group.id})">Керувати</button>
            <button class="small danger" onclick="deleteGroup(${group.id})">Видалити</button>
        `;
        groupsDiv.appendChild(groupCard);
    });
}

function showCreateGroup() {
    hideAllScreens();
    document.getElementById('createGroupModal').classList.remove('hidden');
}

function cancelCreateGroup() {
    document.getElementById('createGroupModal').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
    document.getElementById('groupNameInput').value = '';
}

async function saveGroup() {
    const name = document.getElementById('groupNameInput').value.trim();
    if (!name) {
        alert('Введіть назву групи');
        return;
    }

    await apiRequest('/admin/groups', {
        method: 'POST',
        body: JSON.stringify({ name })
    });

    cancelCreateGroup();
    await loadGroups();
}

async function deleteGroup(groupId) {
    if (!confirm('Видалити цю групу?')) return;
    
    await apiRequest(`/admin/groups/${groupId}`, { method: 'DELETE' });
    await loadGroups();
}

async function manageGroup(groupId) {
    state.currentGroupId = groupId;
    const group = state.groups.find(g => g.id === groupId);
    
    hideAllScreens();
    document.getElementById('manageGroupModal').classList.remove('hidden');
    document.getElementById('manageGroupTitle').textContent = group.name;
    
    // Студенти
    const studentsDiv = document.getElementById('groupStudentsList');
    studentsDiv.innerHTML = '';
    group.students.forEach(username => {
        const item = document.createElement('div');
        item.className = 'list-item';
        item.innerHTML = `
            <span>${username}</span>
            <button class="small danger" onclick="removeStudentFromGroup('${username}')">Видалити</button>
        `;
        studentsDiv.appendChild(item);
    });
    
    const select = document.getElementById('addStudentSelect');
    select.innerHTML = '<option value="">Виберіть студента</option>';
    state.users.forEach(user => {
        if (!group.students.includes(user.username)) {
            select.innerHTML += `<option value="${user.username}">${user.username}</option>`;
        }
    });
    
    // Теми
    const topicsDiv = document.getElementById('groupTopicsList');
    topicsDiv.innerHTML = '';
    group.topics.forEach(topicId => {
        const topic = state.topics.find(t => t.id === topicId);
        if (topic) {
            const item = document.createElement('div');
            item.className = 'list-item';
            item.innerHTML = `
                <span>${topic.name}</span>
                <button class="small danger" onclick="removeTopicFromGroup(${topicId})">Видалити</button>
            `;
            topicsDiv.appendChild(item);
        }
    });
    
    const topicSelect = document.getElementById('addTopicSelect');
    topicSelect.innerHTML = '<option value="">Виберіть тему</option>';
    state.topics.forEach(topic => {
        if (!group.topics.includes(topic.id)) {
            topicSelect.innerHTML += `<option value="${topic.id}">${topic.name}</option>`;
        }
    });
}

function closeManageGroup() {
    document.getElementById('manageGroupModal').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
}

async function addStudentToGroup() {
    const username = document.getElementById('addStudentSelect').value;
    if (!username) return;
    
    await apiRequest(`/admin/groups/${state.currentGroupId}/students`, {
        method: 'POST',
        body: JSON.stringify({ username })
    });
    
    await loadGroups();
    await manageGroup(state.currentGroupId);
}

async function removeStudentFromGroup(username) {
    await apiRequest(`/admin/groups/${state.currentGroupId}/students/${username}`, {
        method: 'DELETE'
    });
    
    await loadGroups();
    await manageGroup(state.currentGroupId);
}

async function addTopicToGroup() {
    const topicId = parseInt(document.getElementById('addTopicSelect').value);
    if (!topicId) return;
    
    await apiRequest(`/admin/groups/${state.currentGroupId}/topics`, {
        method: 'POST',
        body: JSON.stringify({ topic_id: topicId })
    });
    
    await loadGroups();
    await manageGroup(state.currentGroupId);
}

async function removeTopicFromGroup(topicId) {
    await apiRequest(`/admin/groups/${state.currentGroupId}/topics/${topicId}`, {
        method: 'DELETE'
    });
    
    await loadGroups();
    await manageGroup(state.currentGroupId);
}

// === TOPICS ===
async function loadAdminTopics() {
    state.topics = await apiRequest('/admin/topics');
    renderAdminTopics();
}

function renderAdminTopics() {
    const topicsDiv = document.getElementById('adminTopicsList');
    topicsDiv.innerHTML = '';
    
    if (state.topics.length === 0) {
        topicsDiv.innerHTML = '<p>Немає створених тем</p>';
        return;
    }
    
    state.topics.forEach(topic => {
        const topicCard = document.createElement('div');
        topicCard.className = 'card';
        topicCard.innerHTML = `
            <h3>${topic.name}</h3>
            <p>${topic.description}</p>
            <p>Тестів: ${topic.tests.length}</p>
            <button class="small" onclick="manageTopic(${topic.id})">Керувати</button>
            <button class="small danger" onclick="deleteTopic(${topic.id})">Видалити</button>
        `;
        topicsDiv.appendChild(topicCard);
    });
}

function showCreateTopic() {
    hideAllScreens();
    document.getElementById('createTopicModal').classList.remove('hidden');
}

function cancelCreateTopic() {
    document.getElementById('createTopicModal').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
    document.getElementById('topicNameInput').value = '';
    document.getElementById('topicDescInput').value = '';
}

async function saveTopic() {
    const name = document.getElementById('topicNameInput').value.trim();
    const description = document.getElementById('topicDescInput').value.trim();
    
    if (!name) {
        alert('Введіть назву теми');
        return;
    }

    await apiRequest('/admin/topics', {
        method: 'POST',
        body: JSON.stringify({ name, description })
    });

    cancelCreateTopic();
    await loadAdminTopics();
}

async function deleteTopic(topicId) {
    if (!confirm('Видалити цю тему?')) return;
    
    await apiRequest(`/admin/topics/${topicId}`, { method: 'DELETE' });
    await loadAdminTopics();
    await loadGroups();
}

async function manageTopic(topicId) {
    state.currentTopicId = topicId;
    const topic = state.topics.find(t => t.id === topicId);
    
    hideAllScreens();
    document.getElementById('manageTopicModal').classList.remove('hidden');
    document.getElementById('manageTopicTitle').textContent = topic.name;
    document.getElementById('manageTopicDesc').textContent = topic.description;
    
    const testsDiv = document.getElementById('topicTestsList');
    testsDiv.innerHTML = '';
    topic.tests.forEach(testId => {
        const test = state.tests.find(t => t.id === testId);
        if (test) {
            const item = document.createElement('div');
            item.className = 'list-item';
            item.innerHTML = `
                <span>${test.title}</span>
                <button class="small danger" onclick="removeTestFromTopic(${testId})">Видалити</button>
            `;
            testsDiv.appendChild(item);
        }
    });
    
    const testSelect = document.getElementById('addTestSelect');
    testSelect.innerHTML = '<option value="">Виберіть тест</option>';
    state.tests.forEach(test => {
        if (!topic.tests.includes(test.id)) {
            testSelect.innerHTML += `<option value="${test.id}">${test.title}</option>`;
        }
    });
}

function closeManageTopic() {
    document.getElementById('manageTopicModal').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
}

async function addTestToTopic() {
    const testId = parseInt(document.getElementById('addTestSelect').value);
    if (!testId) return;
    
    await apiRequest(`/admin/topics/${state.currentTopicId}/tests`, {
        method: 'POST',
        body: JSON.stringify({ test_id: testId })
    });
    
    await loadAdminTopics();
    await manageTopic(state.currentTopicId);
}

async function removeTestFromTopic(testId) {
    await apiRequest(`/admin/topics/${state.currentTopicId}/tests/${testId}`, {
        method: 'DELETE'
    });
    
    await loadAdminTopics();
    await manageTopic(state.currentTopicId);
}

// === TESTS ===
async function loadAdminTests() {
    state.tests = await apiRequest('/admin/tests');
    renderAdminTests();
}

function renderAdminTests() {
    const testsDiv = document.getElementById('adminTestsList');
    testsDiv.innerHTML = '';
    
    if (state.tests.length === 0) {
        testsDiv.innerHTML = '<p>Немає створених тестів</p>';
        return;
    }
    
    state.tests.forEach(test => {
        const testCard = document.createElement('div');
        testCard.className = 'card';
        testCard.innerHTML = `
            <h3>${test.title}</h3>
            <p>Питань: ${test.questions.length}</p>
            ${test.time_limit ? `<p>Ліміт часу: ${test.time_limit} хв</p>` : '<p>Без ліміту часу</p>'}
            ${test.track_tab_switches ? '<p>🔍 Відстеження вкладки увімкнено</p>' : ''}
            <button class="small danger" onclick="deleteTest(${test.id})">Видалити</button>
        `;
        testsDiv.appendChild(testCard);
    });
}

function showCreateTest() {
    hideAllScreens();
    document.getElementById('createTestScreen').classList.remove('hidden');
    document.getElementById('questionsBuilder').innerHTML = '';
    state.questionCounter = 0;
    addQuestion();
}

function cancelCreateTest() {
    document.getElementById('createTestScreen').classList.add('hidden');
    document.getElementById('adminScreen').classList.remove('hidden');
    document.getElementById('testTitleInput').value = '';
    document.getElementById('testTimeLimitInput').value = '0';
    document.getElementById('trackTabSwitchesInput').checked = false;
}

function addQuestion() {
    state.questionCounter++;
    const qDiv = document.createElement('div');
    qDiv.className = 'question-builder';
    qDiv.id = `question${state.questionCounter}`;
    qDiv.innerHTML = `
        <button class="danger small" style="float: right;" onclick="removeQuestion(${state.questionCounter})">×</button>
        <h3>Питання ${state.questionCounter}</h3>
        <div class="form-group">
            <label>Текст питання:</label>
            <textarea class="question-text" placeholder="Введіть питання"></textarea>
        </div>
        <label>Варіанти відповідей:</label>
        <div class="options-container">
            <div class="option-input">
                <input type="radio" name="correct${state.questionCounter}" value="0" checked>
                <input type="text" placeholder="Варіант 1">
            </div>
            <div class="option-input">
                <input type="radio" name="correct${state.questionCounter}" value="1">
                <input type="text" placeholder="Варіант 2">
            </div>
            <div class="option-input">
                <input type="radio" name="correct${state.questionCounter}" value="2">
                <input type="text" placeholder="Варіант 3">
            </div>
            <div class="option-input">
                <input type="radio" name="correct${state.questionCounter}" value="3">
                <input type="text" placeholder="Варіант 4">
            </div>
        </div>
        <p style="font-size: 12px; color: #666; margin-top: 10px;">
            Позначте правильну відповідь
        </p>
    `;
    document.getElementById('questionsBuilder').appendChild(qDiv);
}

function removeQuestion(id) {
    document.getElementById(`question${id}`).remove();
}

async function saveTest() {
    const title = document.getElementById('testTitleInput').value.trim();
    const timeLimit = parseInt(document.getElementById('testTimeLimitInput').value) || 0;
    const trackTabSwitchesEnabled = document.getElementById('trackTabSwitchesInput').checked;
    
    if (!title) {
        alert('Введіть назву тесту');
        return;
    }

    const questions = [];
    const questionDivs = document.querySelectorAll('.question-builder');
    
    questionDivs.forEach((qDiv, index) => {
        const questionText = qDiv.querySelector('.question-text').value.trim();
        if (!questionText) return;
        
        const options = [];
        const optionInputs = qDiv.querySelectorAll('.option-input input[type="text"]');
        optionInputs.forEach(input => {
            if (input.value.trim()) options.push(input.value.trim());
        });
        
        if (options.length < 2) return;
        
        const correctRadio = qDiv.querySelector('input[type="radio"]:checked');
        const correct = parseInt(correctRadio.value);
        
        questions.push({
            id: index + 1,
            question: questionText,
            options: options,
            correct: correct
        });
    });

    if (questions.length === 0) {
        alert('Додайте хоча б одне питання');
        return;
    }

    await apiRequest('/admin/tests', {
        method: 'POST',
        body: JSON.stringify({ 
            title, 
            questions, 
            time_limit: timeLimit,
            track_tab_switches: trackTabSwitchesEnabled
        })
    });

    cancelCreateTest();
    await loadAdminTests();
}

async function deleteTest(testId) {
    if (!confirm('Видалити цей тест?')) return;
    
    await apiRequest(`/admin/tests/${testId}`, { method: 'DELETE' });
    await loadAdminTests();
    await loadAdminTopics();
}

// === RESULTS ===
async function loadResults() {
    const results = await apiRequest(`/results?role=admin`);
    renderResults(results);
}

function renderResults(results) {
    const resultsDiv = document.getElementById('allResults');
    resultsDiv.innerHTML = '';
    
    if (results.length === 0) {
        resultsDiv.innerHTML = '<p>Поки немає результатів</p>';
        return;
    }
    
    results.forEach(result => {
        const resultCard = document.createElement('div');
        resultCard.className = 'card';
        resultCard.innerHTML = `
            <strong>${result.username}</strong> - ${result.test_title}<br>
            Результат: ${result.score} / ${result.total}<br>
            ${result.tab_switches !== undefined ? `Покидань вкладки: <span style="color: ${result.tab_switches > 0 ? '#e74c3c' : '#27ae60'}; font-weight: bold;">${result.tab_switches}</span><br>` : ''}
            Дата: ${new Date(result.timestamp).toLocaleString('uk-UA')}
        `;
        resultsDiv.appendChild(resultCard);
    });
}

// === UTILS ===
function hideAllScreens() {
    ['adminScreen', 'createGroupModal', 'manageGroupModal', 
     'createTopicModal', 'manageTopicModal', 'createTestScreen'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
}

function logout() {
    state.currentUser = null;
    state.currentRole = null;
    
    if (state.timer) state.timer.stop();
    state.tabTracker.stop();
    
    ['studentScreen', 'testScreen', 'resultScreen', 'adminScreen',
     'createGroupModal', 'manageGroupModal', 'createTopicModal',
     'manageTopicModal', 'createTestScreen'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    
    document.getElementById('loginScreen').classList.remove('hidden');
    document.getElementById('username').value = '';
    document.getElementById('password').value = '';
    document.getElementById('loginError').classList.add('hidden');
}

console.log('App initialized');
