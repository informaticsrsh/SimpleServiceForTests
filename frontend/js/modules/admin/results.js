import { getResults, getUsers } from '../../api/resultsApi.js';

export class ResultsModule {
    constructor() {
        this.results = [];
        this.users = [];
    }

    async load(role) {
        this.results = await getResults('', role);
        this.render();
    }

    async loadUsers() {
        this.users = await getUsers();
        return this.users;
    }

    render() {
        const resultsDiv = document.getElementById('allResults');
        resultsDiv.innerHTML = '';
        
        if (this.results.length === 0) {
            resultsDiv.innerHTML = '<p>Поки немає результатів</p>';
            return;
        }
        
        this.results.forEach(result => {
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

    getUsers() {
        return this.users;
    }
}
