import { login as apiLogin } from '../api/authApi.js';

export class AuthModule {
    constructor() {
        this.currentUser = null;
        this.currentRole = null;
    }

    async login(username, password) {
        try {
            const data = await apiLogin(username, password);
            
            if (data.success) {
                this.currentUser = data.username;
                this.currentRole = data.role;
                return data;
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            throw new Error('Помилка з\'єднання');
        }
    }

    logout() {
        this.currentUser = null;
        this.currentRole = null;
    }

    isLoggedIn() {
        return this.currentUser !== null;
    }

    getUser() {
        return this.currentUser;
    }

    getRole() {
        return this.currentRole;
    }

    isAdmin() {
        return this.currentRole === 'admin';
    }
}
