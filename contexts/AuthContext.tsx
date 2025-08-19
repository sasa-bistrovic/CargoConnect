import React, { useEffect, useState, useCallback } from "react";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as AuthSession from "expo-auth-session";
import * as WebBrowser from "expo-web-browser";
import { router } from "expo-router";
import createContextHook from "@nkzw/create-context-hook";

// Complete the auth session on web
WebBrowser.maybeCompleteAuthSession();

// Google OAuth configuration
// IMPORTANT: Replace these with your actual Google OAuth credentials
const GOOGLE_CLIENT_ID_WEB = "YOUR_WEB_CLIENT_ID.apps.googleusercontent.com";
const GOOGLE_CLIENT_ID_IOS = "YOUR_IOS_CLIENT_ID.apps.googleusercontent.com";
const GOOGLE_CLIENT_ID_ANDROID = "YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com";

// Select the appropriate client ID based on platform
const CLIENT_ID = Platform.select({
  web: GOOGLE_CLIENT_ID_WEB,
  ios: GOOGLE_CLIENT_ID_IOS,
  android: GOOGLE_CLIENT_ID_ANDROID,
  default: GOOGLE_CLIENT_ID_WEB,
});

interface User {
  email: string;
  name?: string;
  picture?: string;
  sub?: string;
  email_verified?: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const [AuthProvider, useAuth] = createContextHook<AuthContextType>(() => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);

  // Configure the auth request
  const [request, response, promptAsync] = AuthSession.useAuthRequest(
    {
      clientId: CLIENT_ID || "",
      scopes: ["openid", "profile", "email"],
      responseType: AuthSession.ResponseType.Token,
      redirectUri: AuthSession.makeRedirectUri({
        scheme: Platform.select({
          web: undefined,
          default: "expo-app",
        }),
      }),
    },
    {
      authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
    }
  );

  // Load stored user data on mount
  useEffect(() => {
    loadStoredUser();
  }, []);

  // Handle auth response
  useEffect(() => {
    if (response?.type === "success" && response.authentication) {
      handleAuthSuccess(response.authentication.accessToken);
    }
  }, [response]);

  const loadStoredUser = async () => {
    try {
      const storedUser = await AsyncStorage.getItem("user");
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        setUser(userData);
        // Navigate to profile if user is already logged in
        router.replace("/(app)/profile");
      }
    } catch (error) {
      console.error("Error loading stored user:", error);
    } finally {
      setIsInitializing(false);
    }
  };

  const handleAuthSuccess = async (accessToken: string) => {
    try {
      setIsLoading(true);
      
      // Fetch user info from Google
      const userInfoResponse = await fetch(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: { Authorization: `Bearer ${accessToken}` },
        }
      );

      if (!userInfoResponse.ok) {
        throw new Error("Failed to fetch user info");
      }

      const userInfo = await userInfoResponse.json();
      
      // Store user data
      await AsyncStorage.setItem("user", JSON.stringify(userInfo));
      await AsyncStorage.setItem("accessToken", accessToken);
      
      setUser(userInfo);
      
      // Navigate to profile
      router.replace("/(app)/profile");
    } catch (error) {
      console.error("Error handling auth success:", error);
      alert("Failed to sign in. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const signInWithGoogle = useCallback(async () => {
    try {
      setIsLoading(true);
      
      if (!CLIENT_ID || CLIENT_ID.includes("YOUR_")) {
        alert("Please configure your Google OAuth Client ID in contexts/AuthContext.tsx");
        return;
      }

      const result = await promptAsync();
      
      if (result?.type === "cancel" || result?.type === "dismiss") {
        setIsLoading(false);
      }
    } catch (error) {
      console.error("Error signing in:", error);
      alert("Failed to sign in. Please try again.");
      setIsLoading(false);
    }
  }, [promptAsync]);

  const signOut = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Clear stored data
      await AsyncStorage.multiRemove(["user", "accessToken"]);
      
      setUser(null);
      
      // Navigate to login
      router.replace("/(auth)/login");
    } catch (error) {
      console.error("Error signing out:", error);
      alert("Failed to sign out. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  return {
    user,
    isLoading: isLoading || isInitializing,
    isAuthenticated: !!user,
    signInWithGoogle,
    signOut,
  };
});