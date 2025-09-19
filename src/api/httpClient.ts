import axios from "axios";
import cookies from 'browser-cookies';

const AUTH_TOKEN_KEY = 'auth-token';

const httpClient = axios.create({
    baseURL: process.env.VUE_APP_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
    withCredentials: true
});

const getAuthToken = () => cookies.get(AUTH_TOKEN_KEY);

const authInterceptor = (config: any) => {
    const token = getAuthToken();
    if (token !== null) {
        config.headers['Authorization'] = `Bearer ${token}`; // ✅ Правильный заголовок
    }
    return config;
}

export function setupHttpInterceptors(store: any, router: any) {
    httpClient.interceptors.request.use(authInterceptor);

    httpClient.interceptors.response.use(
        response => response,
        function (error: any) {
            // УБЕРИТЕ автоматический logout!
            // Просто возвращаем ошибку, чтобы компонент мог её обработать
            if (error.response?.status === 401) {
                console.log('Ошибка авторизации, пользователь не аутентифицирован');
            }
            return Promise.reject(error);
        }
    );
}

export default httpClient;

export {
    AUTH_TOKEN_KEY
};
