import { create } from "zustand";
import { AuthState, Shop, User, Features, Branch } from "@/types";
import { firebaseAuth, firestore } from "@/services/firebase";

interface AuthStore extends AuthState {
  // Auth actions
  setUser: (user: User | null) => void;
  setShop: (shop: Shop | null) => void;
  setBranch: (branch: Branch | null) => void;
  setBranches: (branches: Branch[]) => void;
  setFeatures: (features: Features | null) => void;
  setLoading: (isLoading: boolean) => void;
  setAuthenticated: (isAuthenticated: boolean) => void;

  // Firebase actions
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  logoutUser: () => Promise<void>;
  initializeAuth: () => Promise<void>;

  // Branch actions
  loadBranches: () => Promise<void>;
  switchBranch: (branchId: string) => Promise<void>;

  // Combined actions
  login: (user: User, shop: Shop, features: Features) => void;
  logout: () => void;

  // Feature check helper
  hasFeature: (feature: keyof Features) => boolean;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  // Initial state
  user: null,
  shop: null,
  branch: null,
  branches: [],
  features: null,
  isLoading: true,
  isAuthenticated: false,

  // Auth setters
  setUser: (user) => set({ user }),
  setShop: (shop) => set({ shop }),
  setBranch: (branch) => set({ branch }),
  setBranches: (branches) => set({ branches }),
  setFeatures: (features) => set({ features }),
  setLoading: (isLoading) => set({ isLoading }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),

  // Login with email and password
  loginWithEmail: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      // Sign in with Firebase
      const firebaseUser = await firebaseAuth.signIn(email, password);
      const userId = (firebaseUser as any).uid || firebaseUser.uid;

      // Get user data from Firestore
      const userData = await firestore.getDocument("users", userId) as any;

      if (!userData) {
        throw new Error("User data not found in database");
      }

      // Get shop data
      const shopData = await firestore.getDocument("shops", userData.shopId) as any;

      if (!shopData) {
        throw new Error("Shop data not found. Please contact support.");
      }

      // Update store
      const shop = shopData as Shop;
      set({
        user: userData as User,
        shop,
        features: shopData.features as Features,
        isAuthenticated: true,
        isLoading: false,
      });
      
      // Load branches for huge plan
      if (shop.plan === 'huge') {
        await get().loadBranches();
      }
    } catch (error: any) {
      set({ isLoading: false });
      console.error("Login error:", error);
      throw new Error(error.message || "Failed to login. Please check your credentials.");
    }
  },

  // Sign up with email and password
  signUpWithEmail: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const firebaseUser = await firebaseAuth.signUp(email, password);
      // User document should be created by admin approval process
      // For now, just sign them out as they need approval
      await firebaseAuth.signOut();
      set({ isLoading: false });
    } catch (error: any) {
      set({ isLoading: false });
      console.error("Sign up error:", error);
      throw new Error(error.message || "Failed to create account. Please try again.");
    }
  },

  // Logout user
  logoutUser: async () => {
    set({ isLoading: true });
    try {
      await firebaseAuth.signOut();
      set({
        user: null,
        shop: null,
        features: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error: any) {
      console.error("Logout error:", error);
      set({ isLoading: false });
      throw new Error(error.message || "Failed to logout. Please try again.");
    }
  },

  // Initialize auth on app mount
  initializeAuth: async () => {
    set({ isLoading: true });
    try {
      const firebaseUser = await firebaseAuth.getCurrentUser();

      if (firebaseUser) {
        const userId = (firebaseUser as any).uid;
        // Get user data from Firestore
        const userData = await firestore.getDocument("users", userId) as any;

        if (userData) {
          // Get shop data
          const shopData = await firestore.getDocument("shops", userData.shopId) as any;

          if (shopData) {
            const shop = shopData as Shop;
            set({
              user: userData as User,
              shop,
              features: shopData.features as Features,
              isAuthenticated: true,
              isLoading: false,
            });
            
            // Load branches for huge plan
            if (shop.plan === 'huge') {
              await get().loadBranches();
            }
          }
        }
      } else {
        set({ isLoading: false });
      }
    } catch (error) {
      console.error("Auth initialization error:", error);
      set({ isLoading: false });
    }
  },

  // Combined login action (for manual state update)
  login: (user, shop, features) =>
    set({
      user,
      shop,
      features,
      isAuthenticated: true,
      isLoading: false,
    }),

  // Logout action (for manual state update)
  logout: () =>
    set({
      user: null,
      shop: null,
      branch: null,
      branches: [],
      features: null,
      isAuthenticated: false,
      isLoading: false,
    }),

  // Load branches for huge plan users
  loadBranches: async () => {
    const { user } = get();
    if (!user || !user.shopId) return;

    try {
      const branchesData = await firestore.queryDocuments("branches", "shopId", "==", user.shopId);
      const branches = branchesData as Branch[];
      
      set({ branches });
      
      // If user has a branchId, set it as active
      if (user.branchId) {
        const activeBranch = branches.find(b => b.id === user.branchId);
        if (activeBranch) {
          set({ branch: activeBranch });
        }
      }
    } catch (error) {
      console.error("Error loading branches:", error);
    }
  },

  // Switch active branch
  switchBranch: async (branchId: string) => {
    const { branches } = get();
    
    const selectedBranch = branches.find(b => b.id === branchId);
    if (!selectedBranch) {
      throw new Error("Branch not found");
    }

    set({ branch: selectedBranch });
    
    // Optionally update user's branchId in Firestore
    // This will be implemented based on requirements
  },

  // Feature check helper
  hasFeature: (feature) => {
    const { features } = get();
    return features?.[feature] ?? false;
  },
}));
