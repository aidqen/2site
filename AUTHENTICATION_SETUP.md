# Authentication Setup

This document outlines the Firebase authentication setup for the React Native app.

## Features

- **Email/Password Authentication**: Users can sign up and sign in with email and password
- **Google Sign-In**: Users can sign in with their Google account
- **Facebook Login**: Users can sign in with their Facebook account
- **User Data Management**: User profiles are stored in Firestore with additional data

## Configuration

### Firebase Setup
The app uses Firebase v9+ with the following configuration:
- Authentication with persistence using AsyncStorage
- Firestore for user data storage
- Proper error handling for all authentication methods

### Google Sign-In Setup
1. Configure Google Sign-In in your Firebase console
2. Add the web client ID to the GoogleSignin configuration
3. Ensure proper SHA-1 fingerprints are added for Android

### Facebook Login Setup
1. Configure Facebook Login in your Firebase console
2. Add Facebook App ID to your app configuration
3. Ensure proper permissions are requested

## File Structure

```
lib/
  firebase.js              # Firebase configuration and initialization
services/
  auth.service.ts          # Centralized authentication service
context/
  AuthContext.tsx          # React context for authentication state
app/(back_button)/auth/
  login.tsx               # Login screen
  register.tsx            # Registration screen
```

## Usage

### Authentication Service
The `AuthService` class provides static methods for all authentication operations:

```typescript
// Email/Password Sign Up
const result = await AuthService.signUpWithEmail(email, password, username);

// Email/Password Sign In
const result = await AuthService.signInWithEmail(email, password);

// Google Sign In
const result = await AuthService.signInWithGoogle();

// Facebook Sign In
const result = await AuthService.signInWithFacebook();

// Sign Out
const result = await AuthService.signOut();
```

### Authentication Context
The `AuthContext` provides:
- `user`: Current user object with additional data
- `isLoading`: Loading state
- `isAuthenticated`: Boolean indicating if user is signed in
- `isAdmin`: Boolean indicating if user is admin
- `logout`: Function to sign out
- `refreshUserData`: Function to refresh user data

## User Data Structure

Users are stored in Firestore with the following structure:
```typescript
{
  username: string;
  email: string;
  favoriteLessons: any[];
  createdAt: number;
  isAdmin: boolean;
}
```

## Error Handling

All authentication methods include comprehensive error handling with user-friendly error messages for common scenarios:
- Invalid email format
- Weak passwords
- User not found
- Wrong password
- Account already exists
- Network errors
- Cancelled social logins

## Security Notes

- Passwords are validated to be at least 6 characters long
- Email validation is handled by Firebase
- User data is properly sanitized before storage
- Authentication state is persisted using AsyncStorage
- Proper error messages don't expose sensitive information
