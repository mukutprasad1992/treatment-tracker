

export const checkAuthentication = () => {
    if (typeof window !== 'undefined') {
        try {
            const user = localStorage.getItem('user');
            return user !== null;
        } catch (error) {
            console.error('Error accessing localStorage:', error);
            return false;
        }
    }
    return false; // Default to false if window is not available
};


export const logout = () => {
    if (typeof window !== 'undefined') {
        // Remove user data from local storage upon logout
        localStorage.removeItem('user');
        localStorage.removeItem('defaultPreferences');
        localStorage.removeItem('userPreferences');
        localStorage.removeItem('token');
        localStorage.removeItem('i18nextLng');
        localStorage.removeItem('access-roles');
        localStorage.removeItem('isDarkMode');
        localStorage.removeItem('selectedLanguage');
        document.cookie = 'isLoggedIn=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
    }
};
