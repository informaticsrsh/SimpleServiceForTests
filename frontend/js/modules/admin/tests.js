import { getAdminTests, createTest, deleteTest } from '../../api/testsApi.js';

export class TestsModule {
    constructor() {
        this.tests = [];
        this.questionCounter = 0;
    }

    async load() {
        this.tests = await getAdminTests();
        this.render();
    }

    render() {
        const testsDiv = document.getElementById('adminTestsList');
        testsDiv.innerHTML = '';
        
        if (this.tests.length === 0) {
            testsDiv.innerHTML = '<p>Немає створених тестів</p>';
            return;
        }
        
        this.tests.forEach(test => {
            const testCard = document.createElement('div');
            testCard.className = 'card';
            testCard.innerHTML = `
                <h3>${test.title}</h3>
                <p>Питань: ${test.questions.length}</p>
                ${test.time_limit ? `<p>Ліміт часу: ${test.time_limit} хв</p>` : '<p>Без ліміту часу</p>'}
                ${test.track_tab_switches ? '<p>🔍 Відстеження вкладки увімкнено</p>' : ''}
                <button class="small danger" onclick="window.testsModule.delete(${test.id})">Видалити</button>
            `;
            testsDiv.appendChild(testCard);
        });
    }

    showCreate() {
        document.getElementById('adminScreen').classList.add('hidden');
        document.getElementById('createTestScreen').classList.remove('hidden');
        document.getElementById('questionsBuilder').innerHTML = '';
        this.questionCounter = 0;
        this.addQuestion();
    }

    cancelCreate() {
        document.getElementById('createTestScreen').classList.add('hidden');
        document.getElementById('adminScreen').classList.remove('hidden');
        document.getElementById('testTitleInput').value = '';
        document.getElementById('testTimeLimitInput').value = '0';
        document.getElementById('trackTabSwitchesInput').checked = false;
    }

    addQuestion() {
        this.questionCounter++;
        const qDiv = document.createElement('div');
        qDiv.className = 'question-builder';
        qDiv.id = `question${this.questionCounter}`;
        qDiv.innerHTML = `
            <button class="danger small" style="float: right;" onclick="window.testsModule.removeQuestion(${this.questionCounter})">×</button>
            <h3>Питання ${this.questionCounter}</h3>
            <div class="form-group">
                <label>Текст питання:</label>
                <textarea class="question-text" placeholder="Введіть питання"></textarea>
            </div>
            <label>Варіанти відповідей:</label>
            <div class="options-container">
                <div class="option-input">
                    <input type="radio" name="correct${this.questionCounter}" value="0" checked>
                    <input type="text" placeholder="Варіант 1">
                </div>
                <div class="option-input">
                    <input type="radio" name="correct${this.questionCounter}" value="1">
                    <input type="text" placeholder="Варіант 2">
                </div>
                <div class="option-input">
                    <input type="radio" name="correct${this.questionCounter}" value="2">
                    <input type="text" placeholder="Варіант 3">
                </div>
                <div class="option-input">
                    <input type="radio" name="correct${this.questionCounter}" value="3">
                    <input type="text" placeholder="Варіант 4">
                </div>
            </div>
            <p style="font-size: 12px; color: #666; margin-top: 10px;">
                Позначте правильну відповідь
            </p>
        `;
        document.getElementById('questionsBuilder').appendChild(qDiv);
    }

    removeQuestion(id) {
        document.getElementById(`question${id}`).remove();
    }

    async save() {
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

        await createTest(title, questions, timeLimit, trackTabSwitchesEnabled);
        this.cancelCreate();
        await this.load();
    }

    async delete(testId) {
        if (!confirm('Видалити цей тест?')) return;
        await deleteTest(testId);
        await this.load();
    }

    getTests() {
        return this.tests;
    }
}
