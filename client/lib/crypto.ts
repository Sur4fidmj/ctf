// Web Crypto API implementation for Client-side Zero Knowledge

// Constants
const PBKDF2_ITERATIONS = 100000;
const SALT_LENGTH = 16;
const IV_LENGTH = 12; // 96 bits for AES-GCM

// Types
export interface EncryptedData {
    ciphertext: string;
    iv: string;
}

export interface UserKeys {
    publicKey: CryptoKey;
    privateKey: CryptoKey;
}

// 1. Generate random salt
export function generateSalt(): string {
    const salt = window.crypto.getRandomValues(new Uint8Array(SALT_LENGTH));
    return bufferToHex(salt);
}

// 2. Derive key from password (PBKDF2)
export async function deriveKeyFromPassword(password: string, saltHex: string): Promise<CryptoKey> {
    const enc = new TextEncoder();
    const keyMaterial = await window.crypto.subtle.importKey(
        "raw",
        enc.encode(password),
        { name: "PBKDF2" },
        false,
        ["deriveKey"]
    );

    const salt = hexToBuffer(saltHex);

    return window.crypto.subtle.deriveKey(
        {
            name: "PBKDF2",
            salt: salt,
            iterations: PBKDF2_ITERATIONS,
            hash: "SHA-256",
        },
        keyMaterial,
        { name: "AES-GCM", length: 256 },
        true, // extractable
        ["encrypt", "decrypt"]
    );
}

// 3. Generate RSA Key Pair for user
export async function generateKeyPair(): Promise<UserKeys> {
    const keyPair = await window.crypto.subtle.generateKey(
        {
            name: "RSA-OAEP",
            modulusLength: 2048,
            publicExponent: new Uint8Array([1, 0, 1]),
            hash: "SHA-256",
        },
        true, // extractable
        ["encrypt", "decrypt"]
    );

    return {
        publicKey: keyPair.publicKey,
        privateKey: keyPair.privateKey
    };
}

// 4. Export Key to string (PEM/JSON/Base64)
export async function exportKey(key: CryptoKey): Promise<string> {
    const exported = await window.crypto.subtle.exportKey("jwk", key);
    return JSON.stringify(exported);
}

// 5. Import Key from string
export async function importKey(jwkStr: string, type: "public" | "private"): Promise<CryptoKey> {
    const jwk = JSON.parse(jwkStr);
    return window.crypto.subtle.importKey(
        "jwk",
        jwk,
        {
            name: "RSA-OAEP",
            hash: "SHA-256",
        },
        true,
        type === "public" ? ["encrypt"] : ["decrypt"]
    );
}

// 6. Encrypt Private Key with Derived Password Key (AES-GCM)
export async function encryptPrivateKey(privateKey: CryptoKey, derivedKey: CryptoKey): Promise<EncryptedData> {
    const exportedKey = await exportKey(privateKey);
    const enc = new TextEncoder();
    const data = enc.encode(exportedKey);

    const iv = window.crypto.getRandomValues(new Uint8Array(IV_LENGTH));

    const ciphertext = await window.crypto.subtle.encrypt(
        {
            name: "AES-GCM",
            iv: iv,
        },
        derivedKey,
        data
    );

    return {
        ciphertext: bufferToHex(new Uint8Array(ciphertext)),
        iv: bufferToHex(iv)
    };
}

// 7. Decrypt Private Key with Derived Password Key
export async function decryptPrivateKey(encrypted: EncryptedData, derivedKey: CryptoKey): Promise<CryptoKey> {
    const ciphertext = hexToBuffer(encrypted.ciphertext);
    const iv = hexToBuffer(encrypted.iv);

    const decryptedBuffer = await window.crypto.subtle.decrypt(
        {
            name: "AES-GCM",
            iv: iv,
        },
        derivedKey,
        ciphertext
    );

    const dec = new TextDecoder();
    const jwkStr = dec.decode(decryptedBuffer);
    return importKey(jwkStr, "private");
}

// Helpers
function bufferToHex(buffer: Uint8Array): string {
    return Array.from(buffer)
        .map(b => b.toString(16).padStart(2, "0"))
        .join("");
}

function hexToBuffer(hex: string): Uint8Array {
    const match = hex.match(/.{1,2}/g);
    if (!match) return new Uint8Array();
    return new Uint8Array(match.map(byte => parseInt(byte, 16)));
}
