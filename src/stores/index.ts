import {createStore} from "vuex";
import cookies from 'browser-cookies';
import {AUTH_TOKEN_KEY} from "@/api/httpClient";
import {getFiles, login, logout, register} from "@/api/api"; // Добавьте register

export default createStore({
    state() {
        return {
            authToken: cookies.get(AUTH_TOKEN_KEY),
            files: [],
            notifications: [],
            notificationsCount: 0,
        }
    },
    mutations: {
        SET_TOKEN(state: any, token: string) { // Добавьте эту мутацию
            state.authToken = token;
        },
        authToken(state: any, val: string) {
            state.authToken = val
        },
        files(state: any, val: any[]) { // Исправьте тип
            state.files = val
        },
        notifications(state: any, val: any[]) { // Исправьте тип
            state.notifications = val
        },
        notificationsCount(state: any, val: number) { // Исправьте тип
            state.notificationsCount = val
        }
    },
    getters: {
        isGuest(state: any) {
            return !state.authToken;
        }
    },
    actions: {
        setAuthToken({commit}: any, token: string) {
            commit('SET_TOKEN', token); // Используйте правильное имя мутации
            cookies.set(AUTH_TOKEN_KEY, token);
        },
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        async register({ commit }, credentials: { email: string; password: string }) {
            // eslint-disable-next-line no-useless-catch
            try {
                return await register(credentials.email, credentials.password);
            } catch (error: any) {
                throw error;
            }
        },
        async login({ commit }, credentials: { email: string; password: string }) {
            try {
                // Сначала пробуем войти
                const response = await login(credentials.email, credentials.password);

                // Сохраняем токен
                const token = response.data.authToken;
                if (token) {
                    cookies.set(AUTH_TOKEN_KEY, token);
                    commit('SET_TOKEN', token); // Используйте правильное имя мутации
                }
                return response;

            } catch (error: any) { // Добавьте тип any для error
                // Если ошибка 401 - пользователь не существует
                if (error.response?.status === 401) {
                    try {
                        console.log('Пользователь не найден, пробуем зарегистрировать...');

                        // Регистрируем
                        await register(credentials.email, credentials.password);
                        console.log('Регистрация успешна');

                        // Пробуем войти снова
                        const loginResponse = await login(credentials.email, credentials.password);
                        const token = loginResponse.data.authToken;

                        if (token) {
                            cookies.set(AUTH_TOKEN_KEY, token);
                            commit('SET_TOKEN', token);
                        }
                        return loginResponse;

                    } catch (registerError: any) { // Добавьте тип
                        console.error('Ошибка при регистрации:', registerError);
                        throw registerError;
                    }
                }

                // Другие ошибки
                throw error;
            }
        },
        logout({commit}: any) { // Измените на commit
            return new Promise<void>((resolve) => {
                logout()
                    .then(() => {
                        commit('SET_TOKEN', ''); // Используйте мутацию
                        cookies.erase(AUTH_TOKEN_KEY);
                        resolve();
                    })
                    .catch(() => {
                        commit('SET_TOKEN', ''); // Используйте мутацию
                        cookies.erase(AUTH_TOKEN_KEY);
                        resolve();
                    })
            })
        },
        getFiles({ commit }: any) {
            return getFiles(3)
                .then(res => {
                    commit('files', res.data); // Сохраняем файлы в state
                    return res;
                })
                .catch((err: any) => { // Добавьте тип
                    if (err.response) {
                        throw err.response;
                    } else {
                        throw err;
                    }
                })
        },
        addNotification({state, commit}: any, notification: any) {
            const newCount = state.notificationsCount + 1;
            commit('notificationsCount', newCount);

            notification.id = newCount;

            const updatedNotifications = [...state.notifications, notification];
            commit('notifications', updatedNotifications);

            return notification;
        },
    }
})