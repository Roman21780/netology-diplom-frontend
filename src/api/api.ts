import httpClient, {AUTH_TOKEN_KEY} from "@/api/httpClient";
import cookies from "browser-cookies";


/**
 * Регистрация нового пользователя
 */
const register = (email: string, password: string) => {
    return httpClient.post(
        '/register',
        {
            login: email,
            password
        }
    );
}

/**
 * Вход
 * @param email
 * @param password
 */
const login = (email: string, password: string) => {
    return httpClient.post(
        '/login',
        {
            login: email,
            password
        }
    ).then(response => {
        // Сохраняем токен после успешного логина
        const token = response.data.authToken;
        if (token) {
            cookies.set(AUTH_TOKEN_KEY, token);
        }
        return response;
    });
}

/**
 * Выход
 */
const logout = () => {
    return httpClient.post(
        '/logout'
    );
}

/**
 * Получаем список файлов
 * @param limit
 */
const getFiles = (limit: number) => {
    return httpClient.get(
        `/list?limit=${limit}`,
    );
}

/**
 * Добавляем файл
 */
const uploadFile = (file: File, filename: string) => {
    const formData = new FormData();
    formData.append('file', file);

    // Очистка имени файла
    let cleanFilename = filename;
    if (filename.includes(',')) {
        cleanFilename = filename.split(',')[0].trim();
    }

    return httpClient.post(
        `/file?filename=${encodeURIComponent(cleanFilename)}`,
        formData,
        {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        }
    );
}

/**
 * Скачиваем файл
 */
const downloadFile = (filename: string) => {
    // Очистка имени файла
    let cleanFilename = filename;
    if (filename.includes(',')) {
        cleanFilename = filename.split(',')[0].trim();
    }

    return httpClient.get(
        `/file?filename=${encodeURIComponent(cleanFilename)}`,
        {
            responseType: 'blob'
        }
    );
}

/**
 * Изменяем файл
 */
const updateFile = (filename: string, fileData: any) => {
    // Очистка имени файла
    let cleanFilename = filename;
    if (filename.includes(',')) {
        cleanFilename = filename.split(',')[0].trim();
    }

    return httpClient.put(
        `/file?filename=${encodeURIComponent(cleanFilename)}`,
        {
            ...fileData,
        }
    );
}

/**
 * Удаляем файл
 */
const deleteFile = (filename: string) => {
    // Очистка имени файла
    let cleanFilename = filename;
    if (filename.includes(',')) {
        cleanFilename = filename.split(',')[0].trim();
    }

    return httpClient.delete(
        `/file?filename=${encodeURIComponent(cleanFilename)}`
    );
}

export {
    login,
    logout,
    register,
    getFiles,
    uploadFile,
    downloadFile,
    updateFile,
    deleteFile
}
