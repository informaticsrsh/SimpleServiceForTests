import { AuthModule } from './modules/auth.js';
import { StudentModule } from './modules/student.js';
import { GroupsModule } from './modules/admin/groups.js';
import { TopicsModule } from './modules/admin/topics.js';
import { TestsModule } from './modules/admin/tests.js';
import { ResultsModule } from './modules/admin/results.js';

// Глобальні модулі
window.authModule = new AuthModule();
window.studentModule = null;
window.groupsModule = new GroupsModule();
window.topicsModule = new TopicsModule();
window.testsModule = new TestsModule();
window.resultsModule = new ResultsModule();

// === ЛОГІН ===
window.login = async function() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    
    try {
        const data = await window.authModule.login(username, password);
        
        document.getElementById('loginScreen').classList.add('hidden');
        
        if (data.role === 'admin') {
            await loadAdminPanel();
        } else {
            window.studentModule = new StudentModule(window.authModule);
            await window.studentModule.loadTopics();
        }
    } catch (error) {
        document.getElementById('loginError').textContent = error.message;
        document.getElementById('loginError').classList.remove('hidden');
    }
}

// === АДМІН ПАНЕЛЬ ===
async function loadAdminPanel() {
    const users = await window.resultsModule.loadUsers();
    
    await Promise.all([
        window.groupsModule.load(),
        window.topicsModule.load(),
        window.testsModule.load(),
        window.resultsModule.load('admin')
    ]);
    
    window.groupsModule.setData(users, window.topicsModule.getTopics());
    window.topicsModule.setTests(window.testsModule.getTests());
    
    document.getElementById('adminScreen').classList.remove('hidden');
}

window.switchTab = function(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    event.target.classList.add('active');
    
    ['groupsTab', 'topicsTab', 'testsTab', 'resultsTab'].forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    
    document.getElementById(tab + 'Tab').classList.remove('hidden');
}

// === ГЛОБАЛЬНІ ФУНКЦІЇ ===
window.logout = function() {
    window.authModule.logout();
    
    if (window.studentModule) {
        window.studentModule.tabTracker.stop();
        if (window.studentModule.timer) {
            window.studentModule.timer.stop();
        }
    }
    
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

// === СТУДЕНТ ===
window.backToTopics = function() {
    if (window.studentModule) {
        window.studentModule.backToTopics();
    }
}

window.submitTest = function() {
    if (window.studentModule) {
        window.studentModule.submitTest();
    }
}

// === GROUPS ===
window.showCreateGroup = () => window.groupsModule.showCreate();
window.cancelCreateGroup = () => window.groupsModule.cancelCreate();
window.saveGroup = () => window.groupsModule.save();

// === TOPICS ===
window.showCreateTopic = () => window.topicsModule.showCreate();
window.cancelCreateTopic = () => window.topicsModule.cancelCreate();
window.saveTopic = () => window.topicsModule.save();
window.closeManageTopic = () => window.topicsModule.closeManage();
window.addTestToTopic = () => window.topicsModule.addTest();

// === TESTS ===
window.showCreateTest = () => window.testsModule.showCreate();
window.cancelCreateTest = () => window.testsModule.cancelCreate();
window.saveTest = () => window.testsModule.save();
window.addQuestion = () => window.testsModule.addQuestion();

// === GROUPS MANAGE ===
window.closeManageGroup = () => window.groupsModule.closeManage();
window.addStudentToGroup = () => window.groupsModule.addStudent();
window.addTopicToGroup = () => window.groupsModule.addTopic();

console.log('App initialized');
