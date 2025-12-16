import { getGroups, createGroup, deleteGroup, addStudentToGroup, removeStudentFromGroup, addTopicToGroup, removeTopicFromGroup } from '../../api/groupsApi.js';

export class GroupsModule {
    constructor() {
        this.groups = [];
        this.currentGroupId = null;
        this.users = [];
        this.topics = [];
    }

    setData(users, topics) {
        this.users = users;
        this.topics = topics;
    }

    async load() {
        this.groups = await getGroups();
        this.render();
    }

    render() {
        const groupsDiv = document.getElementById('groupsList');
        groupsDiv.innerHTML = '';
        
        if (this.groups.length === 0) {
            groupsDiv.innerHTML = '<p>Немає створених груп</p>';
            return;
        }
        
        this.groups.forEach(group => {
            const groupCard = document.createElement('div');
            groupCard.className = 'card';
            groupCard.innerHTML = `
                <h3>${group.name}</h3>
                <p>Студентів: ${group.students.length}</p>
                <p>Тем: ${group.topics.length}</p>
                <button class="small" onclick="window.groupsModule.manage(${group.id})">Керувати</button>
                <button class="small danger" onclick="window.groupsModule.delete(${group.id})">Видалити</button>
            `;
            groupsDiv.appendChild(groupCard);
        });
    }

    showCreate() {
        document.getElementById('adminScreen').classList.add('hidden');
        document.getElementById('createGroupModal').classList.remove('hidden');
    }

    cancelCreate() {
        document.getElementById('createGroupModal').classList.add('hidden');
        document.getElementById('adminScreen').classList.remove('hidden');
        document.getElementById('groupNameInput').value = '';
    }

    async save() {
        const name = document.getElementById('groupNameInput').value.trim();
        if (!name) {
            alert('Введіть назву групи');
            return;
        }

        await createGroup(name);
        this.cancelCreate();
        await this.load();
    }

    async delete(groupId) {
        if (!confirm('Видалити цю групу?')) return;
        await deleteGroup(groupId);
        await this.load();
    }

    async manage(groupId) {
        this.currentGroupId = groupId;
        const group = this.groups.find(g => g.id === groupId);
        
        document.getElementById('adminScreen').classList.add('hidden');
        document.getElementById('manageGroupModal').classList.remove('hidden');
        document.getElementById('manageGroupTitle').textContent = group.name;
        
        this.renderGroupStudents(group);
        this.renderGroupTopics(group);
    }

    renderGroupStudents(group) {
        const studentsDiv = document.getElementById('groupStudentsList');
        studentsDiv.innerHTML = '';
        
        group.students.forEach(username => {
            const item = document.createElement('div');
            item.className = 'list-item';
            item.innerHTML = `
                <span>${username}</span>
                <button class="small danger" onclick="window.groupsModule.removeStudent('${username}')">Видалити</button>
            `;
            studentsDiv.appendChild(item);
        });
        
        const select = document.getElementById('addStudentSelect');
        select.innerHTML = '<option value="">Виберіть студента</option>';
        this.users.forEach(user => {
            if (!group.students.includes(user.username)) {
                select.innerHTML += `<option value="${user.username}">${user.username}</option>`;
            }
        });
    }

    renderGroupTopics(group) {
        const topicsDiv = document.getElementById('groupTopicsList');
        topicsDiv.innerHTML = '';
        
        group.topics.forEach(topicId => {
            const topic = this.topics.find(t => t.id === topicId);
            if (topic) {
                const item = document.createElement('div');
                item.className = 'list-item';
                item.innerHTML = `
                    <span>${topic.name}</span>
                    <button class="small danger" onclick="window.groupsModule.removeTopic(${topicId})">Видалити</button>
                `;
                topicsDiv.appendChild(item);
            }
        });
        
        const select = document.getElementById('addTopicSelect');
        select.innerHTML = '<option value="">Виберіть тему</option>';
        this.topics.forEach(topic => {
            if (!group.topics.includes(topic.id)) {
                select.innerHTML += `<option value="${topic.id}">${topic.name}</option>`;
            }
        });
    }

    closeManage() {
        document.getElementById('manageGroupModal').classList.add('hidden');
        document.getElementById('adminScreen').classList.remove('hidden');
    }

    async addStudent() {
        const username = document.getElementById('addStudentSelect').value;
        if (!username) return;
        
        await addStudentToGroup(this.currentGroupId, username);
        await this.load();
        await this.manage(this.currentGroupId);
    }

    async removeStudent(username) {
        await removeStudentFromGroup(this.currentGroupId, username);
        await this.load();
        await this.manage(this.currentGroupId);
    }

    async addTopic() {
        const topicId = parseInt(document.getElementById('addTopicSelect').value);
        if (!topicId) return;
        
        await addTopicToGroup(this.currentGroupId, topicId);
        await this.load();
        await this.manage(this.currentGroupId);
    }

    async removeTopic(topicId) {
        await removeTopicFromGroup(this.currentGroupId, topicId);
        await this.load();
        await this.manage(this.currentGroupId);
    }
}
