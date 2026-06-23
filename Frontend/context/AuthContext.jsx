import { createContext, useEffect, useState } from "react";
import axios from 'axios';
import toast from "react-hot-toast";
import { io } from "socket.io-client";

const backendUrl = import.meta.env.VITE_BACKEND_URL;
axios.defaults.baseURL = backendUrl;

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(localStorage.getItem("token"));
    const [authUsers, setAuthUsers] = useState(null);
    const [onlineUsers, setOnlineUsers] = useState([]);
    const [socket, setSocket] = useState(null);

    //check if user is authenticated and if so , set the user data and connect the socket
    const checkAuth = async () => {
        try {
            const { data } = await axios.get("/auth/check");

            if (data.success) {
                setAuthUsers(data.user);
                
            }
        } catch (error) {
            toast.error(error.message);
        }
    }

    // login function to handle user authentication and socket connection
    const login = async (state, credentials) => {
        try {
            const { data } = await axios.post(`/auth/${state}`, credentials);

            if (data.success) {
                setAuthUsers(data.userData);
                connectSocket(data.userData);

                axios.defaults.headers.common["token"] = data.token;
                setToken(data.token);
                localStorage.setItem("token", data.token);

                toast.success(data.message);
            } else {
                toast.error(data.message); // FIXED
            }

        } catch (error) {
            toast.error(error.message);
        }
    }

    // logout function to handle user logout and socket disconnection
    const logout = async () => {
        localStorage.removeItem("token");
        setToken(null);
        setAuthUsers(null);
        setOnlineUsers([]);

        axios.defaults.headers.common["token"] = null;

        toast.success("Logged out successfully.. ");

        if (socket) {
            socket.disconnect();
        }
    }

    //Update profile function to handle user profile updates
    const updateProfile = async (body) => {
        try {
            const { data } = await axios.put("/auth/update-profile", body);

            if (data.success) {
                setAuthUsers(data.user);
                toast.success("Profile Updated successfully..");
            } 

        } catch (error) {
            toast.error(error.message);
        }
    }

    // Connect socket function to handle connection and online users updates
    const connectSocket = (userData) => {
        if (!userData || socket?.connected) return;

        const newSocket = io(backendUrl, {
            query: {
                userId: userData._id,
            }
        });

        setSocket(newSocket);

        newSocket.on("getOnlineUsers", (users) => {
            setOnlineUsers(users);
        });
    }

    // Auto reconnect socket AFTER refresh/login
  
    useEffect(() => {
        if (authUsers) {
            connectSocket(authUsers);
        }
    }, [authUsers]);

    useEffect(() => {
        if (token) {
            axios.defaults.headers.common["token"] = token;
        }
        checkAuth();
            return () => {
        if (socket) {
            socket.disconnect();
        }
    };

    }, []);

    const value = {
        axios,
        authUsers,
        onlineUsers,
        socket,
        login,
        logout,
        updateProfile
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}





