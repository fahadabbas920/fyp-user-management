// lib/auth-flow-manager.ts
import { supabase } from '@/lib/supabase';

export interface AuthFlowResult {
    success: boolean;
    message: string;
    data?: any;
    nextStep?: 'verify_email' | 'login' | 'update_password' | 'dashboard';
    params?: Record<string, string>;
}

export class AuthFlowManager {
    /**
     * Handle user registration with email confirmation
     */
    static async handleRegistration(email: string, password: string): Promise<AuthFlowResult> {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    emailRedirectTo: 'insurasync://email-confirmed',
                },
            });

            if (error) {
                return {
                    success: false,
                    message: error.message,
                };
            }

            if (!data.session) {
                // Email confirmation required
                return {
                    success: true,
                    message: 'Registration successful! Please check your email for verification.',
                    nextStep: 'verify_email',
                    params: { email, type: 'email_confirmation' },
                };
            } else {
                // Auto-signed in
                return {
                    success: true,
                    message: 'Registration successful! Welcome!',
                    nextStep: 'dashboard',
                    data: data.session,
                };
            }
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Registration failed',
            };
        }
    }

    /**
     * Handle user login
     */
    static async handleLogin(email: string, password: string): Promise<AuthFlowResult> {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                // Check if it's an email not confirmed error
                if (error.message.toLowerCase().includes('email not confirmed')) {
                    await supabase.auth.resend({ type: 'signup', email });
                    return {
                        success: false,
                        message: 'Please verify your email before logging in. A new code has been sent.',
                        nextStep: 'verify_email',
                        params: { email, type: 'email_confirmation' },
                    };
                }

                return {
                    success: false,
                    message: error.message,
                };
            }

            return {
                success: true,
                message: 'Login successful!',
                nextStep: 'dashboard',
                data: data.session,
            };
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Login failed',
            };
        }
    }

    /**
     * Handle password reset request
     */
    static async handlePasswordResetRequest(email: string): Promise<AuthFlowResult> {
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: 'insurasync://reset-password',
            });

            if (error) {
                return {
                    success: false,
                    message: error.message,
                };
            }

            return {
                success: true,
                message: 'Password reset instructions sent to your email.',
                nextStep: 'verify_email',
                params: { email, type: 'password_reset' },
            };
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Failed to send reset email',
            };
        }
    }

    /**
     * Handle OTP verification for different flows
     */
    static async handleOtpVerification(
        email: string,
        otp: string,
        type: 'email_confirmation' | 'password_reset'
    ): Promise<AuthFlowResult> {
        try {
            const { data, error } = await supabase.auth.verifyOtp({
                email,
                token: otp,
                type: type === 'password_reset' ? 'recovery' : 'signup',
            });

            if (error) {
                return {
                    success: false,
                    message: error.message,
                };
            }

            switch (type) {
                case 'email_confirmation':
                    return {
                        success: true,
                        message: 'Email verified successfully!',
                        nextStep: 'login',
                        data: data.session,
                    };

                case 'password_reset':
                    return {
                        success: true,
                        message: 'Verification successful! You can now reset your password.',
                        nextStep: 'update_password',
                        params: { email, verified: 'true' },
                        data: data.session,
                    };

                default:
                    return {
                        success: false,
                        message: 'Invalid verification type',
                    };
            }
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Verification failed',
            };
        }
    }

    /**
     * Handle password update
     */
    static async handlePasswordUpdate(newPassword: string): Promise<AuthFlowResult> {
        try {
            // Check if user is authenticated
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                return {
                    success: false,
                    message: 'You must be logged in to update your password.',
                };
            }

            const { error } = await supabase.auth.updateUser({
                password: newPassword,
            });

            if (error) {
                return {
                    success: false,
                    message: error.message,
                };
            }

            // Sign out user so they login with new password
            await supabase.auth.signOut();

            return {
                success: true,
                message: 'Password updated successfully! Please login with your new password.',
                nextStep: 'login',
            };
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Password update failed',
            };
        }
    }

    /**
     * Resend verification email/OTP
     */
    static async handleResendVerification(
        email: string,
        type: 'email_confirmation' | 'password_reset'
    ): Promise<AuthFlowResult> {
        try {
            let result;

            switch (type) {
                case 'email_confirmation':
                    result = await supabase.auth.resend({
                        type: 'signup',
                        email,
                    });
                    break;

                case 'password_reset':
                    result = await supabase.auth.resetPasswordForEmail(email, {
                        redirectTo: 'insurasync://reset-password',
                    });
                    break;

                default:
                    return {
                        success: false,
                        message: 'Invalid resend type',
                    };
            }

            if (result.error) {
                return {
                    success: false,
                    message: result.error.message,
                };
            }

            return {
                success: true,
                message: 'Verification code resent successfully!',
            };
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Failed to resend verification',
            };
        }
    }

    /**
     * Check authentication status
     */
    static async checkAuthStatus(): Promise<{
        isAuthenticated: boolean;
        user?: any;
        session?: any;
    }> {
        try {
            const { data: { session }, error } = await supabase.auth.getSession();

            if (error) {
                console.error('Auth check error:', error);
                return { isAuthenticated: false };
            }

            return {
                isAuthenticated: !!session,
                user: session?.user,
                session,
            };
        } catch (err) {
            console.error('Auth status check failed:', err);
            return { isAuthenticated: false };
        }
    }

    /**
     * Handle logout
     */
    static async handleLogout(): Promise<AuthFlowResult> {
        try {
            const { error } = await supabase.auth.signOut();

            if (error) {
                return {
                    success: false,
                    message: error.message,
                };
            }

            return {
                success: true,
                message: 'Logged out successfully',
                nextStep: 'login',
            };
        } catch (err: any) {
            return {
                success: false,
                message: err.message || 'Logout failed',
            };
        }
    }

    /**
     * Validate email format
     */
    static validateEmail(email: string): boolean {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    /**
     * Validate password strength
     */
    static validatePassword(password: string): {
        isValid: boolean;
        strength: 'weak' | 'fair' | 'good' | 'strong';
        issues: string[];
    } {
        const issues: string[] = [];

        if (password.length < 6) {
            issues.push('Password must be at least 6 characters');
        }

        if (password.length < 8) {
            issues.push('Recommended: At least 8 characters');
        }

        if (!/[a-z]/.test(password)) {
            issues.push('Recommended: Include lowercase letters');
        }

        if (!/[A-Z]/.test(password)) {
            issues.push('Recommended: Include uppercase letters');
        }

        if (!/\d/.test(password)) {
            issues.push('Recommended: Include numbers');
        }

        if (!/[^A-Za-z0-9]/.test(password)) {
            issues.push('Recommended: Include special characters');
        }

        let strength: 'weak' | 'fair' | 'good' | 'strong' = 'weak';
        const score = [
            password.length >= 8,
            /[a-z]/.test(password),
            /[A-Z]/.test(password),
            /\d/.test(password),
            /[^A-Za-z0-9]/.test(password),
        ].filter(Boolean).length;

        if (score >= 4) strength = 'strong';
        else if (score >= 3) strength = 'good';
        else if (score >= 2) strength = 'fair';

        return {
            isValid: password.length >= 6,
            strength,
            issues: issues.filter((_, i) => i === 0 || password.length >= 6), // Only show critical issues if password is too short
        };
    }
}