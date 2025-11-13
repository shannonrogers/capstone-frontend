import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

 // moved this up and exported so I can use it in views

export const useAuth = () => {
    const context = useContext(AuthContext)
    return context
}

export const API_URL = 'http://127.0.0.1:5000';



// Example: saving a MealDB recipe when fetched

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : 'null')
    const [token, setToken] = useState(localStorage.getItem('token') || 'null')


    const login = async (email, password) => {
        const response = await fetch(API_URL + '/users/login', {
            method: 'POST', 
            headers: {
                'Content-Type': 'application/json'   
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })

        if (!response.ok) {
            console.error("Login failed")
            return false;
            
        }

        const data = await response.json();
        setUser(data.user);
        setToken(data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        localStorage.setItem('token', data.token);
        return true
    };

    const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    };

    const value = {
        token,
        user,
        login,
        logout
    }



    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};