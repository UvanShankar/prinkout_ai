import React, { useState, useEffect, useContext } from "react";
import { Text, View, TextInput, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { AuthStackNavigationProp, AuthStackParamList } from "../../navigation/AuthNavigator";
import { useMutation } from '@tanstack/react-query';
import { loginUserWithMobile, verifyOtp } from '../../services/authApi';
import { RouteProp } from '@react-navigation/native';
import { AuthContext } from '../../context/AuthContext';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function LoginScreen() {
    const route = useRoute<RouteProp<AuthStackParamList, 'Login'>>();
    const [mobileNumber, setMobileNumber] = useState("");
    const [otp, setOTP] = useState("");
    const [waitingForOtp, setWaitingForOtp] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState<string | null>(null);
    const [toastOpacity] = useState(new Animated.Value(0));
    const navigation = useNavigation<AuthStackNavigationProp>();
    const { setUser, setToken } = useContext(AuthContext);

    useEffect(() => {
        if (route.params?.mobileNumber) {
            setMobileNumber(route.params.mobileNumber);
        }
    }, [route.params?.mobileNumber]);

    const showToast = (msg: string, type: 'error' | 'success' = 'error') => {
        if (type === 'error') setError(msg);
        else setSuccess(msg);
        Animated.timing(toastOpacity, {
            toValue: 1,
            duration: 200,
            useNativeDriver: true,
        }).start(() => {
            setTimeout(() => {
                Animated.timing(toastOpacity, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }).start(() => {
                    setError(null);
                    setSuccess(null);
                });
            }, 2500);
        });
    };

    const loginMutation = useMutation({
        mutationFn: (mobile: string) => loginUserWithMobile(mobile),
        onSuccess: () => {
            setWaitingForOtp(true);
        },
        onError: (error: any) => {
            showToast(error.message || 'Login failed', 'error');
        },
    });

    const verifyOtpMutation = useMutation({
        mutationFn: async ({ mobile, otp }: { mobile: string; otp: string }) => {
            // Call verifyOtp and get both data and response
            const response = await fetch(`https://prinkoutfrontend-8u3b.onrender.com/api/v1/users/auth/verifyOTP`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ mobile, otp }),
            });
            const data = await response.json();
            return { data, headers: response.headers };
        },
        onSuccess: ({ data, headers }) => {
            // Extract JWT from Set-Cookie
            const setCookie = headers.get('set-cookie') || headers.get('Set-Cookie');
            if (setCookie) {
                const match = setCookie.match(/access_token=([^;]+)/);
                if (match) setToken(match[1]);
            }
            setUser(data.data); // set user in context
        },
        onError: (error: any) => {
            showToast(error.message || 'OTP verification failed', 'error');
        },
    });

    const requestOtp = async () => {
        loginMutation.mutate(mobileNumber);
    };

    const handleVerify = async () => {
        verifyOtpMutation.mutate({ mobile: mobileNumber, otp });
    };

    return (
        <SafeAreaView style={styles.container}>
            {(error || success) && (
                <Animated.View style={[styles.toast, { opacity: toastOpacity, backgroundColor: error ? '#e74c3c' : '#27ae60' }]}> 
                    <Text style={styles.toastText}>{error || success}</Text>
                </Animated.View>
            )}
            <KeyboardAwareScrollView
                contentContainerStyle={[styles.cardWrapper]}

                extraScrollHeight={40}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.flexGrow} />
                <View style={styles.card}>
                    <Text style={styles.title}>Login</Text>
                    {waitingForOtp ? (
                        <>
                            <TextInput
                                style={styles.input}
                                placeholder="OTP"
                                value={otp}
                                onChangeText={setOTP}
                                keyboardType="number-pad"
                                maxLength={6}
                            />
                            <TouchableOpacity style={styles.button} onPress={handleVerify} disabled={verifyOtpMutation.status === 'pending'}>
                                <Text style={styles.buttonText}>{verifyOtpMutation.status === 'pending' ? 'VERIFYING...' : 'VERIFY'}</Text>
                            </TouchableOpacity>
                        </>
                    ) : (
                        <>
                            <TextInput
                                style={styles.input}
                                placeholder="Mobile number"
                                value={mobileNumber}
                                onChangeText={setMobileNumber}
                                keyboardType="phone-pad"
                                maxLength={15}
                            />
                            <TouchableOpacity style={styles.button} onPress={requestOtp} disabled={loginMutation.status === 'pending'}>
                                <Text style={styles.buttonText}>{loginMutation.status === 'pending' ? 'LOGGING IN...' : 'LOGIN'}</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </KeyboardAwareScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f2f2f2',
    },
    toast: {
        position: 'absolute',
        top: 40,
        left: 20,
        right: 20,
        // backgroundColor: '#e74c3c', // now dynamic
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 10,
        zIndex: 100,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 6,
        elevation: 8,
    },
    toastText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
    flexGrow: {
        flex: 1,
    },
    cardWrapper: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    card: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 28,
        borderTopRightRadius: 28,
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 8,
        elevation: 8,
    },
    title: {
        fontSize: 28,
        fontFamily: "serif",
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 28,
        color: '#575353ff',
    },
    input: {
        backgroundColor: '#f6f7fa',
        borderRadius: 10,
        padding: 16,
        marginBottom: 18,
        fontSize: 16,
        borderWidth: 0,
    },
    button: {
        backgroundColor: '#888',
        borderRadius: 24,
        paddingVertical: 16,
        alignItems: 'center',
        marginTop: 8,
    },
    buttonText: {
        fontSize: 17,
        fontWeight: 'bold',
        color: '#fff',
        letterSpacing: 1,
    },
});