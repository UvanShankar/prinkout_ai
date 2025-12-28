import { AuthStackParamList } from "@prinkout/navigation/AuthNavigator";
import { RouteProp, useRoute, useNavigation } from "@react-navigation/native";
import React, { useState } from "react";
import { Text, View, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert, Animated } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useMutation } from '@tanstack/react-query';
import { registerUser } from '../../services/authApi';
import { AuthStackNavigationProp } from "@prinkout/navigation/AuthNavigator";
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

export default function SignUpScreen() {
    const [name, setName] = useState("");
    const [mobileNumber, setMobileNumber] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [toastOpacity] = useState(new Animated.Value(0));
    const route = useRoute<RouteProp<AuthStackParamList, 'SignUp'>>();
    const navigation = useNavigation<AuthStackNavigationProp>();

    React.useEffect(() => {
        if (route.params?.mobileNumber) {
            setMobileNumber(route.params.mobileNumber);
        }
    }, [route.params?.mobileNumber]);

    const showToast = (msg: string) => {
        setError(msg);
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
                }).start(() => setError(null));
            }, 2500);
        });
    };

    const mutation = useMutation({
        mutationFn: (mobile: string) => registerUser(mobile),
        onSuccess: () => {
            console.log('Signup successful');
            navigation.navigate('Login', { mobileNumber });
        },
        onError: (error: any) => {
            console.error('Signup error:', error);
            showToast(error.message || 'Signup failed');
        },
    });

    const handleSignUp = () => {
        mutation.mutate(mobileNumber);
    };

    return (
        <SafeAreaView style={styles.container}>
            {error && (
                <Animated.View style={[styles.toast, { opacity: toastOpacity }]}> 
                    <Text style={styles.toastText}>{error}</Text>
                </Animated.View>
            )}
            <KeyboardAwareScrollView
                contentContainerStyle={styles.cardWrapper}
                extraScrollHeight={40}
                keyboardShouldPersistTaps="handled"
            >
                <View style={styles.flexGrow} />
                <View style={styles.card}>
                    <Text style={styles.title}>Signup</Text>
                    <Text style={styles.subtitle}>Lets get started</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Name"
                        value={name}
                        onChangeText={setName}
                        maxLength={50}
                    />
                    <TextInput
                        style={styles.input}
                        placeholder="Mobile number"
                        value={mobileNumber}
                        onChangeText={setMobileNumber}
                        keyboardType="phone-pad"
                        maxLength={15}
                    />
                    <TouchableOpacity style={styles.button} onPress={handleSignUp} disabled={mutation.status === 'pending'}>
                        <Text style={styles.buttonText}>{mutation.status === 'pending' ? 'SIGNING UP...' : 'SIGN UP'}</Text>
                    </TouchableOpacity>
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
        backgroundColor: '#e74c3c',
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
        borderTopLeftRadius: 60,
        borderTopRightRadius: 60,
        paddingHorizontal: 24,
        paddingTop: 32,
        paddingBottom: 40,
        shadowColor: '#121212ff',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.08,
        shadowRadius: 9,
        elevation: 8,
    },
    title: {
        fontSize: 28,
        fontFamily: "serif",
        fontWeight: 'bold',
        textAlign: 'center',
        marginBottom: 4,
        color: '#575353ff',
    },
    subtitle: {
        fontSize: 15,
        color: '#888',
        textAlign: 'center',
        marginBottom: 28,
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