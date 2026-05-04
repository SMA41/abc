/**
 * Firebase service integration
 * Credentials are loaded from environment variables in .env.local
 */

import { initializeApp } from "firebase/app";
import {
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User
} from "firebase/auth";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  updateDoc,
  deleteDoc,
  addDoc,
  QueryConstraint
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || ""
};

// Validate Firebase config
if (!firebaseConfig.apiKey || !firebaseConfig.projectId) {
  console.error("Firebase configuration is missing. Please check your .env file.");
}

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Auth Functions
export const firebaseAuth = {
  // Sign up with email and password
  signUp: async (email: string, password: string) => {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Sign in with email and password
  signIn: async (email: string, password: string) => {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      return result.user;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Sign out
  signOut: async () => {
    try {
      await signOut(auth);
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Get current user
  getCurrentUser: () => {
    return new Promise((resolve, reject) => {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        unsubscribe();
        resolve(user);
      }, reject);
    });
  },

  // Subscribe to auth state changes
  onAuthStateChange: (callback: (user: User | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },
};

// Firestore Functions
export const firestore = {
  // Create document
  createDocument: async (collectionName: string, docId: string, data: any) => {
    try {
      await setDoc(doc(db, collectionName, docId), data);
      return { id: docId, ...data };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Add document with auto-generated ID
  addDocument: async (collectionName: string, data: any) => {
    try {
      const result = await addDoc(collection(db, collectionName), data);
      return { id: result.id, ...data };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Get single document
  getDocument: async (collectionName: string, docId: string) => {
    try {
      const result = await getDoc(doc(db, collectionName, docId));
      return result.exists() ? { id: result.id, ...result.data() } : null;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Get documents with query
  getDocuments: async (collectionName: string, constraints?: QueryConstraint[]) => {
    try {
      const q = constraints
        ? query(collection(db, collectionName), ...(constraints as any))
        : collection(db, collectionName);
      const result = await getDocs(q as any);
      return result.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Query documents
  queryDocuments: async (collectionName: string, field: string, operator: any, value: any) => {
    try {
      const q = query(
        collection(db, collectionName),
        where(field, operator, value)
      );
      const result = await getDocs(q);
      return result.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Update document
  updateDocument: async (collectionName: string, docId: string, data: any) => {
    try {
      await updateDoc(doc(db, collectionName, docId), data);
      return { id: docId, ...data };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },

  // Delete document
  deleteDocument: async (collectionName: string, docId: string) => {
    try {
      await deleteDoc(doc(db, collectionName, docId));
      return { id: docId };
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};

// Groq AI API (Grok)
export const aiService = {
  // Generate insights using Groq API
  generateInsights: async (prompt: string, maxRetries = 2) => {
    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      throw new Error("Groq API key not configured. Please check your .env file.");
    }

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        // Wait before retry (exponential backoff)
        if (attempt > 0) {
          const waitTime = Math.pow(2, attempt) * 1000; // 2s, 4s
          console.log(`Rate limited. Waiting ${waitTime/1000}s before retry ${attempt}/${maxRetries}...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
        }

        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model: "llama-3.3-70b-versatile",
            messages: [
              {
                role: "user",
                content: prompt,
              },
            ],
            temperature: 0.7,
            max_tokens: 2048,
          }),
        });

        // Handle rate limiting
        if (response.status === 429) {
          const errorData = await response.json().catch(() => null);
          const retryAfter = response.headers.get('Retry-After');
          const waitTime = retryAfter ? parseInt(retryAfter) * 1000 : Math.pow(2, attempt + 1) * 1000;
          
          console.warn(`Rate limited. Waiting ${waitTime/1000}s...`);
          await new Promise(resolve => setTimeout(resolve, waitTime));
          continue; // Retry
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => null);
          const errorMessage = errorData?.error?.message || errorData?.error || response.statusText;
          throw new Error(`Groq API error (${response.status}): ${errorMessage}`);
        }

        const data = await response.json();
        
        if (!data.choices || !data.choices[0] || !data.choices[0].message) {
          console.error("Unexpected API response:", data);
          throw new Error("Invalid response from AI service");
        }
        
        return data.choices[0].message.content;
      } catch (error: any) {
        lastError = error;
        
        // Don't retry on certain errors
        if (error.message.includes("401") || error.message.includes("404")) {
          throw error;
        }
        
        // Continue retry loop for other errors
        if (attempt < maxRetries) {
          console.warn(`Attempt ${attempt + 1} failed:`, error.message);
          continue;
        }
      }
    }

    // All retries failed
    throw lastError || new Error("AI service request failed after multiple attempts");
  },
};
