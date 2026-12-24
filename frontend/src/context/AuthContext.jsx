import { createContext, useEffect, useState } from "react";
import API from "../api/axios";

export const AuthContext = createContext();

export const AuthProvider = ({children}) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Check authentication when app loads
    const checkAuth = async () => {
        try {
            const { data } = await API.get("/auth/me");

            setUser(data.user);
            setIsAuthenticated(true);

        } catch (error) {
            setUser(null);
            setIsAuthenticated(false);

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        checkAuth();
    }, []);

    // Handle expired or invalid token on API requests
    useEffect(() => {
        const interceptor = API.interceptors.response.use(
            (response) => response,
            (error) => {
                if (error.response?.status === 401) {
                    setUser(null);
                    setIsAuthenticated(false);
                }

                return Promise.reject(error);
            }
        );

        return () => {
            API.interceptors.response.eject(interceptor);
        };
    }, []);


    // signup
    const signup = async (name, email, password) => {
        try {
            const {data} = await API.post(`/auth/signup`, {
                name, email, password 
            })

            setUser(data.user);
            setIsAuthenticated(true);

            return data;
        } catch (error) {
            throw error.response?.data || { message: "Signup failed" };
        }
    }
    
    // login
    const login = async (email, password) => {
        try {
            const { data } = await API.post("/auth/login", {
                email,
                password,
            });

            setUser(data.user);
            setIsAuthenticated(true);

            return data;
        } catch (error) {
            throw error.response?.data || { message: "Login failed" };
        }
    };

    // logout
    const logout = async () => {
        try {
            await API.post("/auth/logout");

            setUser(null);
            setIsAuthenticated(false);

        } catch (error) {
            throw error.response?.data || {
                message: "Logout failed"
            };
        }
    };  

    return (
        <AuthContext.Provider value={{user, isAuthenticated, signup, login, loading, logout}}>
            {children}
        </AuthContext.Provider>
    )
}
