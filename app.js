const API_URL = 'http://localhost:5000/api';
let currentUser = null;
let currentRole = null;
let currentTestId = null;
let currentGroupId = null;
let currentTopicId = null;
let questionCounter = 0;
let timerInterval = null;
let timeRemaining = 0;
let tabSwitchCount = 0;
let trackTabSwitches = false;

let topics = [];
let tests = [];
let groups = [];
let users = [];

async function login() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const response = await fetch(`${API_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.username;
            currentRole = data.role;
            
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

// === СТУДЕНТ ===
async function loadStudentPanel() {
    const response = await fetch(`${API_URL}/topics?username=${currentUser}`);
    topics = await response.json();
    
    const topicsDiv = document.getElementById('topicsList');
    topicsDiv.innerHTML = '';
    
    if (topics.length === 0) {
        topicsDiv.innerHTML = '<p>Немає доступних тем</p>';
    } else {
        topics.forEach(topic => {
            const topicDiv = document.createElement('div');
            topicDiv.className = 'topic-section';
            topicDiv.innerHTML = `
                <h2>${topic.name}</h2>
                <p>${topic.description}</p>
                <div style="margin-top: 15px;">
                    ${topic.tests.map(test => `
                        <div class="test-item" onclick="startTest(${test.id}, '${test.title}')">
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
    
    document.getElementById('studentScreen').classList.remove('hidden');
}

async function startTest(testId, testTitle) {
    currentTestId = testId;
    tabSwitchCount = 0;
    
    // Знаходимо тест
    let test = null;
    for (let topic of topics) {
        test = topic.tests.find(t => t.id === testId);
        if (test) break;
    }
    
    trackTabSwitches = test.track_tab_switches || false;
    
    document.getElementById('testTitle').textContent = testTitle;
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
    
    // Запуск таймера якщо є ліміт
    if (test.time_limit && test.time_limit > 0) {
        startTimer(test.time_limit);
    }
    
    // Запуск відстеження вкладки
    if (trackTabSwitches) {
        startTabTracking();
    }
    
    document.getElementById('testScreen').classList.remove('hidden');
}

function startTabTracking() {
    const counterDiv = document.getElementById('tabSwitchCounter');
    counterDiv.classList.remove('hidden');
    updateTabSwitchDisplay();
    
    window.addEventListener('blur', handleTabSwitch);
    window.addEventListener('visibilitychange', handleVisibilityChange);
}

function stopTabTracking() {
    window.removeEventListener('blur', handleTabSwitch);
    window.removeEventListener('visibilitychange', handleVisibilityChange);
    document.getElementById('tabSwitchCounter').classList.add('hidden');
}

function handleTabSwitch() {
    if (trackTabSwitches) {
        tabSwitchCount++;
        updateTabSwitchDisplay();
    }
}

function handleVisibilityChange() {
    if (trackTabSwitches && document.hidden) {
        tabSwitchCount++;
        updateTabSwitchDisplay();
    }
}

function updateTabSwitchDisplay() {
    const display = document.getElementById('tabSwitchCounter');
    display.textContent = `Покидань: ${tabSwitchCount}`;
    if (tabSwitchCount > 0) {
        display.classList.add('warning');
    }
}

function startTimer(minutes) {
    timeRemaining = minutes * 60; // переводимо в секунди
    const timerDisplay = document.getElementById('timerDisplay');
    timerDisplay.classList.remove('hidden');
    
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 60) {
            timerDisplay.classList.add('warning');
        }
        
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            alert('Час вийшов! Тест буде автоматично відправлено.');
            submitTest();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    document.getElementById('timerDisplay').textContent = 
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    document.getElementById('timerDisplay').classList.add('hidden');
    document.getElementById('timerDisplay').classList.remove('warning');
}

async function submitTest() {
    stopTimer();
    stopTabTracking();
    
    let test = null;
    for (let topic of topics) {
        test = topic.tests.find(t => t.id === currentTestId);
        if (test) break;
    }
    
    const answers = test.questions.map(q => {
        const selected = document.querySelector(`input[name="question${q.id}"]:checked`);
        return selected ? parseInt(selected.value) : -1;
    });
    
    const response = await fetch(`${API_URL}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
            username: currentUser, 
            test_id: currentTestId,
            answers,
            tab_switches: tabSwitchCount
        })
    });
    
    const data = await response.json();
    
    document.getElementById('testScreen').classList.add('hidden');
    document.getElementById('studentScore').textContent = `${data.score} / ${data.total}`;
    document.getElementById('resultScreen').classList.remove('hidden');
}

function backToTopics() {
    stopTimer();
    stopTabTracking();
    tabSwitchCount = 0;
    document.getElementById('testScreen').classList.add('hidden');
    document.getElementById('resultScreen').classList.add('hidden');
    loadStudentPanel();
}

// === АДМІНІСТРАТОР ===
async function loadAdminPanel() {
    await Promise.all([
        loadGroups(),
        loadAdminTopics(),
        loadAdminTests(),
        loadResults(),
        loadUsers()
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

// === ГРУПИ ===
async function loadGroups() {
    const response = await fetch(`${API_URL}/admin/groups`);
    groups = await response.json();
    
    const groupsDiv = document.getElementById('groupsList');
    groupsDiv.innerHTML = '';
    
    if (groups.length === 0) {
        groupsDiv.innerHTML = '<p>Немає створених груп</p>';
    } else {
        groups.forEach(group => {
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

    await fetch(`${API_URL}/admin/groups`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name })
    });

    cancelCreateGroup();
    await loadGroups();
}

async function deleteGroup(groupId) {
    if (!confirm('Видалити цю групу?')) return;
    
    await fetch(`${API_URL}/admin/groups/${groupId}`, {
        method: 'DELETE'
    });
    
    await loadGroups();
}

async function manageGroup(groupId) {
    currentGroupId = groupId;
    const group = groups.find(g => g.id === groupId);
    
    hideAllScreens();
    document.getElementById('manageGroupModal').classList.remove('hidden');
    document.getElementById('manageGroupTitle').textContent = group.name;
    
    // Студенти групи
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
    
    // Список студентів для додавання
    const select = document.getElementById('addStudentSelect');
    select.innerHTML = '<option value="">Виберіть студента</option>';
    users.forEach(user => {
        if (!group.students.includes(user.username)) {
            select.innerHTML += `<option value="${user.username}">${user.username}</option>`;
        }
    });
    
    // Теми групи
    const topicsDiv = document.getElementById('groupTopicsList');
    topicsDiv.innerHTML = '';
    group.topics.forEach(topicId => {
        const topic = topics.find(t => t.id === topicId);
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
    
    // Список тем для додавання
    const topicSelect = document.getElementById('addTopicSelect');
    topicSelect.innerHTML = '<option value="">Виберіть тему</option>';
    topics.forEach(topic => {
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
    
    await fetch(`${API_URL}/admin/groups/${currentGroupId}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
    });
    
    await loadGroups();
    await manageGroup(currentGroupId);
}

async function removeStudentFromGroup(username) {
    await fetch(`${API_URL}/admin/groups/${currentGroupId}/students/${username}`, {
        method: 'DELETE'
    });
    
    await loadGroups();
    await manageGroup(currentGroupId);
}

async function addTopicToGroup() {
    const topicId = parseInt(document.getElementById('addTopicSelect').value);
    if (!topicId) return;
    
    await fetch(`${API_URL}/admin/groups/${currentGroupId}/topics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic_id: topicId })
    });
    
    await loadGroups();
    await manageGroup(currentGroupId);
}

async function removeTopicFromGroup(topicId) {
    await fetch(`${API_URL}/admin/groups/${currentGroupId}/topics/${topicId}`, {
        method: 'DELETE'
    });
    
    await loadGroups();
    await manageGroup(currentGroupId);
}

// === ТЕМИ ===
async function loadAdminTopics() {
    const response = await fetch(`${API_URL}/admin/topics`);
    topics = await response.json();
    
    const topicsDiv = document.getElementById('adminTopicsList');
    topicsDiv.innerHTML = '';
    
    if (topics.length === 0) {
        topicsDiv.innerHTML = '<p>Немає створених тем</p>';
    } else {
        topics.forEach(topic => {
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

    await fetch(`${API_URL}/admin/topics`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description })
    });

    cancelCreateTopic();
    await loadAdminTopics();
}

async function deleteTopic(topicId) {
    if (!confirm('Видалити цю тему?')) return;
    
    await fetch(`${API_URL}/admin/topics/${topicId}`, {
        method: 'DELETE'
    });
    
    await loadAdminTopics();
    await loadGroups();
}

async function manageTopic(topicId) {
    currentTopicId = topicId;
    const topic = topics.find(t => t.id === topicId);
    
    hideAllScreens();
    document.getElementById('manageTopicModal').classList.remove('hidden');
    document.getElementById('manageTopicTitle').textContent = topic.name;
    document.getElementById('manageTopicDesc').textContent = topic.description;
    
    // Тести теми
    const testsDiv = document.getElementById('topicTestsList');
    testsDiv.innerHTML = '';
    topic.tests.forEach(testId => {
        const test = tests.find(t => t.id === testId);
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
    
    // Список тестів для додавання
    const testSelect = document.getElementById('addTestSelect');
    testSelect.innerHTML = '<option value="">Виберіть тест</option>';
    tests.forEach(test => {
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
    
    await fetch(`${API_URL}/admin/topics/${currentTopicId}/tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ test_id: testId })
    });
    
    await loadAdminTopics();
    await manageTopic(currentTopicId);
}

async function removeTestFromTopic(testId) {
    await fetch(`${API_URL}/admin/topics/${currentTopicId}/tests/${testId}`, {
        method: 'DELETE'
    });
    
    await loadAdminTopics();
    await manageTopic(currentTopicId);
}

// === ТЕСТИ ===
async function loadAdminTests() {
    const response = await fetch(`${API_URL}/admin/tests`);
    tests = await response.json();
    
    const testsDiv = document.getElementById('adminTestsList');
    testsDiv.innerHTML = '';
    
    if (tests.length === 0) {
        testsDiv.innerHTML = '<p>Немає створених тестів</p>';
    } else {
        tests.forEach(test => {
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
}

function showCreateTest() {
    hideAllScreens();
    document.getElementById('createTestScreen').classList.remove('hidden');
    document.getElementById('questionsBuilder').innerHTML = '';
    questionCounter = 0;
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
    questionCounter++;
    const qDiv = document.createElement('div');
    qDiv.className = 'question-builder';
    qDiv.id = `question${questionCounter}`;
    qDiv.innerHTML = `
        <button class="danger small" style="float: right;" onclick="removeQuestion(${questionCounter})">×</button>
        <h3>Питання ${questionCounter}</h3>
        <div class="form-group">
            <label>Текст питання:</label>
            <textarea class="question-text" placeholder="Введіть питання"></textarea>
        </div>
        <label>Варіанти відповідей:</label>
        <div class="options-container">
            <div class="option-input">
                <input type="radio" name="correct${questionCounter}" value="0" checked>
                <input type="text" placeholder="Варіант 1">
            </div>
            <div class="option-input">
                <input type="radio" name="correct${questionCounter}" value="1">
                <input type="text" placeholder="Варіант 2">
            </div>
            <div class="option-input">
                <input type="radio" name="correct${questionCounter}" value="2">
                <input type="text" placeholder="Варіант 3">
            </div>
            <div class="option-input">
                <input type="radio" name="correct${questionCounter}" value="3">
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

    await fetch(`${API_URL}/admin/tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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
    
    await fetch(`${API_URL}/admin/tests/${testId}`, {
        method: 'DELETE'
    });
    
    await loadAdminTests();
    await loadAdminTopics();
}

// === РЕЗУЛЬТАТИ ===
async function loadResults() {
    const response = await fetch(`${API_URL}/results?role=admin`);
    const results = await response.json();
    
    const resultsDiv = document.getElementById('allResults');
    resultsDiv.innerHTML = '';
    
    if (results.length === 0) {
        resultsDiv.innerHTML = '<p>Поки немає результатів</p>';
    } else {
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
}

async function loadUsers() {
    const response = await fetch(`${API_URL}/admin/users`);
    users = await response.json();
}

function hideAllScreens() {
    ['adminScreen', 'createGroupModal', 'manageGroupModal', 
     'createTopicModal', 'manageTopicModal', 'createTestScreen'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
}

function logout() {
    currentUser = null;
    currentRole = null;
    stopTimer();
    stopTabTracking();
    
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
