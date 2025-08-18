import React, { useEffect, useCallback } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  Alert,
  Platform,
} from 'react-native';
import { useAuthRequest, makeRedirectUri, ResponseType } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useAuth } from '@/hooks/auth-context';
import { LinearGradient } from 'expo-linear-gradient';
import { LogOut, User, Mail, Shield, ArrowLeft } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import Colors from '@/constants/colors';

WebBrowser.maybeCompleteAuthSession();

const GOOGLE_CONFIG = {
  clientId: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
  clientSecret: 'YOUR_CLIENT_SECRET',
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
  tokenEndpoint: 'https://oauth2.googleapis.com/token',
  revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
};

const discovery = {
  authorizationEndpoint: GOOGLE_CONFIG.authorizationEndpoint,
  tokenEndpoint: GOOGLE_CONFIG.tokenEndpoint,
  revocationEndpoint: GOOGLE_CONFIG.revocationEndpoint,
};

export default function AuthScreen() {
  const { user, login, logout, isLoading } = useAuth();
  const router = useRouter();

  const redirectUri = makeRedirectUri({
    scheme: 'com.yourapp.oauth',
    path: 'redirect',
  });

  console.log('Redirect URI:', redirectUri);

  const [request, response, promptAsync] = useAuthRequest(
    {
      clientId: GOOGLE_CONFIG.clientId,
      scopes: ['openid', 'profile', 'email'],
      responseType: ResponseType.Code,
      redirectUri,
      extraParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    },
    discovery
  );

  const handleAuthCode = useCallback(async (code: string) => {
    try {
      const tokenResponse = await fetch(GOOGLE_CONFIG.tokenEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          redirect_uri: redirectUri,
          client_id: GOOGLE_CONFIG.clientId,
          client_secret: GOOGLE_CONFIG.clientSecret,
        }).toString(),
      });

      const tokens = await tokenResponse.json();

      if (tokens.error) {
        throw new Error(tokens.error_description || 'Failed to exchange code for tokens');
      }

      const userInfoResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: {
          Authorization: `Bearer ${tokens.access_token}`,
        },
      });

      const userInfo = await userInfoResponse.json();

      await login({
        ...userInfo,
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        idToken: tokens.id_token,
      });

      router.replace('/habits');
    } catch (error) {
      console.error('Token exchange error:', error);
      Alert.alert('Authentication Failed', 'Could not complete sign in. Please try again.');
    }
  }, [login, router, redirectUri]);

  useEffect(() => {
    if (response?.type === 'success') {
      const { code } = response.params;
      handleAuthCode(code);
    } else if (response?.type === 'error') {
      Alert.alert(
        'Authentication Error',
        response.error?.message || 'Something went wrong during authentication'
      );
    }
  }, [response, handleAuthCode]);

  const handleGoogleSignIn = () => {
    promptAsync();
  };

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            await logout();
            router.replace('/');
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (user) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={[Colors.primary, Colors.primaryLight]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <SafeAreaView edges={['top']}>
            <View style={styles.headerContent}>
              <TouchableOpacity
                style={styles.backButton}
                onPress={() => router.back()}
              >
                <ArrowLeft size={24} color="white" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Profile</Text>
              <View style={styles.placeholder} />
            </View>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.content}>
          <View style={styles.profileCard}>
            <View style={styles.profileHeader}>
              {user.picture ? (
                <Image source={{ uri: user.picture }} style={styles.profileImage} />
              ) : (
                <View style={styles.profileImagePlaceholder}>
                  <User size={40} color={Colors.textSecondary} />
                </View>
              )}
              <Text style={styles.welcomeText}>Welcome back!</Text>
            </View>

            <View style={styles.userInfo}>
              <Text style={styles.userName}>{user.name}</Text>
              <View style={styles.infoRow}>
                <Mail size={16} color={Colors.textSecondary} />
                <Text style={styles.userEmail}>{user.email}</Text>
              </View>
              {user.verified_email && (
                <View style={styles.verifiedBadge}>
                  <Shield size={14} color={Colors.success} />
                  <Text style={styles.verifiedText}>Verified Account</Text>
                </View>
              )}
            </View>

            <View style={styles.tokenInfo}>
              <Text style={styles.tokenTitle}>Session Information</Text>
              <View style={styles.tokenRow}>
                <Text style={styles.tokenLabel}>User ID:</Text>
                <Text style={styles.tokenValue}>{user.id}</Text>
              </View>
              <View style={styles.tokenRow}>
                <Text style={styles.tokenLabel}>Locale:</Text>
                <Text style={styles.tokenValue}>{user.locale || 'Not specified'}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.signOutButton} onPress={handleSignOut}>
              <LogOut size={20} color="white" />
              <Text style={styles.signOutButtonText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <LinearGradient
      colors={[Colors.primary, Colors.secondary]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.container}
    >
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.authHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <ArrowLeft size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sign In</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.loginContainer}>
          <View style={styles.logoContainer}>
            <View style={styles.googleLogo}>
              <Text style={[styles.googleLogoLetter, { color: '#4285F4' }]}>G</Text>
              <Text style={[styles.googleLogoLetter, { color: '#EA4335' }]}>o</Text>
              <Text style={[styles.googleLogoLetter, { color: '#FBBC04' }]}>o</Text>
              <Text style={[styles.googleLogoLetter, { color: '#4285F4' }]}>g</Text>
              <Text style={[styles.googleLogoLetter, { color: '#34A853' }]}>l</Text>
              <Text style={[styles.googleLogoLetter, { color: '#EA4335' }]}>e</Text>
            </View>
            <Text style={styles.oauthTitle}>OAuth 2.0</Text>
          </View>

          <View style={styles.loginCard}>
            <Text style={styles.loginTitle}>Sign in to continue</Text>
            <Text style={styles.loginSubtitle}>
              Use your Google account to sync your habits
            </Text>

            <TouchableOpacity
              style={styles.googleButton}
              onPress={handleGoogleSignIn}
              disabled={!request}
            >
              <Image
                source={{ uri: 'https://www.google.com/favicon.ico' }}
                style={styles.googleIcon}
              />
              <Text style={styles.googleButtonText}>Sign in with Google</Text>
            </TouchableOpacity>

            <View style={styles.configInfo}>
              <Text style={styles.configTitle}>OAuth Configuration</Text>
              <View style={styles.configRow}>
                <Text style={styles.configLabel}>Redirect URI:</Text>
                <Text style={styles.configValue} numberOfLines={2}>
                  {redirectUri}
                </Text>
              </View>
              <Text style={styles.configNote}>
                Replace the Client ID and Secret in the code with your actual Google OAuth credentials
              </Text>
            </View>
          </View>

          <Text style={styles.footer}>Powered by Google OAuth 2.0</Text>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  header: {
    paddingBottom: 16,
  },
  authHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
    marginBottom: 24,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  placeholder: {
    width: 40,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  loginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  googleLogo: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  googleLogoLetter: {
    fontSize: 48,
    fontWeight: 'bold',
  },
  oauthTitle: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    opacity: 0.9,
  },
  loginCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 30,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  loginTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 30,
    textAlign: 'center',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  googleIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  googleButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  configInfo: {
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 20,
  },
  configTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#999',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  configRow: {
    marginBottom: 8,
  },
  configLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  configValue: {
    fontSize: 11,
    color: '#999',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  configNote: {
    fontSize: 11,
    color: '#EA4335',
    marginTop: 12,
    fontStyle: 'italic',
  },
  footer: {
    marginTop: 30,
    fontSize: 12,
    color: '#fff',
    opacity: 0.8,
  },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  profileImagePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surfaceSecondary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  userInfo: {
    alignItems: 'center',
    marginBottom: 24,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  userEmail: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.success + '20',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 8,
  },
  verifiedText: {
    fontSize: 12,
    color: Colors.success,
    fontWeight: '600',
  },
  tokenInfo: {
    backgroundColor: Colors.surfaceSecondary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  tokenTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textLight,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  tokenRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  tokenLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  tokenValue: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '500',
  },
  signOutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.error,
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  signOutButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
});