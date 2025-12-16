import { getTopics, createTopic, deleteTopic, addTestToTopic, removeTestFromTopic } from '../../api/topicsApi.js';

export class TopicsModule {
    constructor() {
        this.topics = [];
        this.currentTopicId = null;
        this.tests = [];
    }

    setTests(tests) {
        this.tests = tests;
    }

    async load() {
        this.topics = await getTopics();
        this.render();
    }

    render() {
        const topicsDiv = document.getElementById('adminTopicsList');
        topicsDiv.innerHTML = '';
        
        if (this.topics.length === 0) {
            topicsDiv.innerHTML = '<p>Немає створених тем</p>';
            return;
        }
        
        this.topics.forEach(topic => {
            const topicCard = document.createElement('div');
            topicCard.className = 'card';
            topicCard.innerHTML = `
                <h3>${topic.name}</h3>
                <p>${topic.description}</p>
                <p>Тестів: ${topic.tests.length}</p>
                <button class="small" onclick="window.topicsModule.manage(${topic.id})">Керувати</button>
                <button class="small danger" onclick="window.topicsModule.delete(${topic.id})">Видалити</button>
            `;
            topicsDiv.appendChild(topicCard);
        });
    }

    showCreate() {
        document.getElementById('adminScreen').classList.add('hidden');
        document.getElementById('createTopicModal').classList.remove('hidden');
    }

    cancelCreate() {
        document.getElementById('createTopicModal').classList.add('hidden');
        document.getElementById('adminScreen').classList.remove('hidden');
        document.getElementById('topicNameInput').value = '';
        document.getElementById('topicDescInput').value = '';
    }

    async save() {
        const name = document.getElementById('topicNameInput').value.trim();
        const description = document.getElementById('topicDescInput').value.trim();
        
        if (!name) {
            alert('Введіть назву теми');
            return;
        }

        await createTopic(name, description);
        this.cancelCreate();
        await this.load();
    }

    async delete(topicId) {
        if (!confirm('Видалити цю тему?')) return;
        await deleteTopic(topicId);
        await this.load();
    }

    async manage(topicId) {
        this.currentTopicId = topicId;
        const topic = this.topics.find(t => t.id === topicId);
        
        document.getElementById('adminScreen').classList.add('hidden');
        document.getElementById('manageTopicModal').classList.remove('hidden');
        document.getElementById('manageTopicTitle').textContent = topic.name;
        document.getElementById('manageTopicDesc').textContent = topic.description;
        
        this.renderTopicTests(topic);
    }

    renderTopicTests(topic) {
        const testsDiv = document.getElementById('topicTestsList');
        testsDiv.innerHTML = '';
        
        topic.tests.forEach(testId => {
            const test = this.tests.find(t => t.id === testId);
            if (test) {
                const item = document.createElement('div');
                item.className = 'list-item';
                item.innerHTML = `
                    <span>${test.title}</span>
                    <button class="small danger" onclick="window.topicsModule.removeTest(${testId})">Видалити</button>
                `;
                testsDiv.appendChild(item);
            }
        });
        
        const select = document.getElementById('addTestSelect');
        select.innerHTML = '<option value="">Виберіть тест</option>';
        this.tests.forEach(test => {
            if (!topic.tests.includes(test.id)) {
                select.innerHTML += `<option value="${test.id}">${test.title}</option>`;
            }
        });
    }

    closeManage() {
        document.getElementById('manageTopicModal').classList.add('hidden');
        document.getElementById('adminScreen').classList.remove('hidden');
    }

    async addTest() {
        const testId = parseInt(document.getElementById('addTestSelect').value);
        if (!testId) return;
        
        await addTestToTopic(this.currentTopicId, testId);
        await this.load();
        await this.manage(this.currentTopicId);
    }

    async removeTest(testId) {
        await removeTestFromTopic(this.currentTopicId, testId);
        await this.load();
        await this.manage(this.currentTopicId);
    }

    getTopics() {
        return this.topics;
    }
}
