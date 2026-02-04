"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import * as crypto from './crypto';

interface User {
    username: string;
    role: string;
    score: number;
}

interface UserContextType {
    user: User | null;
    keys: crypto.UserKeys | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, password: string, inviteCode?: string) => Promise<void>;
    logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [keys, setKeys] = useState<crypto.UserKeys | null>(null);
    const [loading, setLoading] = useState(true);
    const router = useRouter();

    useEffect(() => {
        // Check local storage for session (simplified)
        const storedUser = localStorage.getItem('ctf_user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (username: string, password: string) => {
        // 1. Get salt and encrypted keychain from server
        const res = await fetch('http://localhost:3001/api/login-challenge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username }),
        });

        if (!res.ok) throw new Error(await res.text());

        const { salt, encryptedKeychain, role, score } = await res.json();

        // 2. Derive key from password
        const derivedKey = await crypto.deriveKeyFromPassword(password, salt);

        // 3. Decrypt private key
        const privateKey = await crypto.decryptPrivateKey(encryptedKeychain, derivedKey);
        // Note: Public key would ideally be fetched or re-derived, 
        // but for this demo/MVP we might just store/use private key or fetch public key separately.
        // Let's fetch public key to be complete.
        const pubKeyRes = await fetch(`http://localhost:3001/api/keys/${username}`);
        const { publicKey: pubKeyJwk } = await pubKeyRes.json();
        const publicKey = await crypto.importKey(pubKeyJwk, 'public');

        // 4. Update state
        const userData = { username, role, score };
        setUser(userData);
        setKeys({ privateKey, publicKey });
        localStorage.setItem('ctf_user', JSON.stringify(userData));

        router.push('/challenges');
    };

    const register = async (username: string, password: string, inviteCode?: string) => {
        // 1. Generate new key pair
        const keyPair = await crypto.generateKeyPair();

        // 2. Generate random salt
        const salt = crypto.generateSalt();

        // 3. Derive key from password
        const derivedKey = await crypto.deriveKeyFromPassword(password, salt);

        // 4. Encrypt private key (keychain)
        const encryptedKeychain = await crypto.encryptPrivateKey(keyPair.privateKey, derivedKey);

        // 5. Send to server
        const publicKeyJwk = await crypto.exportKey(keyPair.publicKey);

        const res = await fetch('http://localhost:3001/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username,
                salt,
                publicKey: publicKeyJwk,
                encryptedKeychain,
                role: inviteCode ? 'admin' : 'player',
                inviteCode
            }),
        });

        if (!res.ok) throw new Error(await res.text());

        // Auto-login
        const { role } = await res.json();
        const userData = { username, role, score: 0 };
        setUser(userData);
        setKeys(keyPair);
        localStorage.setItem('ctf_user', JSON.stringify(userData));

        router.push('/challenges');
    };

    const logout = () => {
        setUser(null);
        setKeys(null);
        localStorage.removeItem('ctf_user');
        router.push('/');
    };

    return (
        <UserContext.Provider value={{ user, keys, loading, login, register, logout }}>
            {children}
        </UserContext.Provider>
    );
}

export const useUser = () => {
    const context = useContext(UserContext);
    if (context === undefined) {
        throw new Error('useUser must be used within a UserProvider');
    }
    return context;
};
