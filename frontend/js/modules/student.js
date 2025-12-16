import { getStudentTopics, submitTest } from '../api/testsApi.js';
import { Timer } from '../utils/timer.js';
import { TabTracker } from '../utils/tabTracker.js';

export class StudentModule {
    constructor(auth) {
        this.auth = auth;
        this.topics = [];
        this.currentTestId = null;
        this.currentTest = null;
        this.timer = null;
        this.tabTracker = new TabTracker();
    }

    async loadTopics() {
        this.topics = await getStudentTopics(this.auth.getUser());
        this.renderTopics();
        document.getElementById('studentScreen').classList.remove('hidden');
    }

    renderTopics() {
        const topicsDiv = document.getElementById('topicsList');
        topicsDiv.innerHTML = '';
        
        if (this.topics.length === 0) {
            topicsDiv.innerHTML = '<p>Немає доступних тем</p>';
            return;
        }
        
        this.topics.forEach(topic => {
            const topicDiv = document.createElement('div');
            topicDiv.className = 'topic-section';
            topicDiv.innerHTML = `
                <h2>${topic.name}</h2>
                <p>${topic.description}</p>
                <div style="margin-top: 15px;">
                    ${topic.tests.map(test => `
                        <div class="test-item" onclick="window.studentModule.startTest(${test.id})">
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

    startTest(testId) {
        this.currentTestId = testId;
        this.currentTest = this.findTest(testId);
        
        if (!this.currentTest) return;
        
        document.getElementById('testTitle').textContent = this.currentTest.title;
        document.getElementById('studentScreen').classList.add('hidden');
        
        this.renderTestQuestions();
        
        if (this.currentTest.time_limit && this.currentTest.time_limit > 0) {
            this.timer = new Timer(
                this.currentTest.time_limit,
                null,
                () => {
                    alert('Час вийшов! Тест буде автоматично відправлено.');
                    this.submitTest();
                }
            );
            this.timer.start();
        }
        
        if (this.currentTest.track_tab_switches) {
            this.tabTracker.start();
        }
        
        document.getElementById('testScreen').classList.remove('hidden');
    }

    findTest(testId) {
        for (let topic of this.topics) {
            const test = topic.tests.find(t => t.id === testId);
            if (test) return test;
        }
        return null;
    }

    renderTestQuestions() {
        const questionsDiv = document.getElementById('questions');
        questionsDiv.innerHTML = '';
        
        this.currentTest.questions.forEach((q, index) => {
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
    }

    async submitTest() {
        if (this.timer) this.timer.stop();
        this.tabTracker.stop();
        
        const answers = this.currentTest.questions.map(q => {
            const selected = document.querySelector(`input[name="question${q.id}"]:checked`);
            return selected ? parseInt(selected.value) : -1;
        });
        
        const data = await submitTest(
            this.auth.getUser(),
            this.currentTestId,
            answers,
            this.tabTracker.getCount()
        );
        
        document.getElementById('testScreen').classList.add('hidden');
        document.getElementById('studentScore').textContent = `${data.score} / ${data.total}`;
        document.getElementById('resultScreen').classList.remove('hidden');
    }

    backToTopics() {
        if (this.timer) this.timer.stop();
        this.tabTracker.stop();
        this.tabTracker.reset();
        
        document.getElementById('testScreen').classList.add('hidden');
        document.getElementById('resultScreen').classList.add('hidden');
        this.loadTopics();
    }
}
