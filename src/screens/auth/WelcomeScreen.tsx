import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { AuthStackNavigationProp } from '../../navigation/AuthNavigator';
import { SafeAreaView } from 'react-native-safe-area-context';

const WelcomeScreen = () => {
  const navigation = useNavigation<AuthStackNavigationProp>();
  const [termsAccepted, setTermsAccepted] = useState(false);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.flexGrow} />
      <View style={styles.centeredContent}>
        <Text style={styles.title}>Welcome</Text>
        <Text style={styles.subtitle}>From pixels to paper, insantly.</Text>
        <TouchableOpacity
          style={[styles.button, styles.signUpButton]}
          onPress={() => navigation.navigate('SignUp', { mobileNumber: '' })}
        >
          <Text style={[styles.buttonText, styles.signUpButtonText]}>SIGN UP</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.button, styles.loginButton]}
          onPress={() => navigation.navigate('Login', {})}
        >
          <Text style={[styles.buttonText, styles.loginButtonText]}>LOGIN</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.termsContainer}>
        <TouchableOpacity onPress={() => setTermsAccepted(!termsAccepted)} style={styles.checkboxBox}>
          {termsAccepted && <View style={styles.checkboxChecked} />}
        </TouchableOpacity>
        <Text style={styles.termsText}>Terms & conditions</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#b0b0b0',
  },
  flexGrow: {
    flex: 1,
  },
  centeredContent: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 60,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#e0e0e0',
    marginBottom: 40,
  },
  button: {
    width: 280,
    borderRadius: 24,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 18,
  },
  signUpButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#fff',
  },
  signUpButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 17,
  },
  loginButton: {
    backgroundColor: '#fff',
  },
  loginButtonText: {
    color: '#888',
    fontWeight: 'bold',
    fontSize: 17,
  },
  buttonText: {
    letterSpacing: 1,
  },
  termsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  checkboxBox: {
    width: 18,
    height: 18,
    borderWidth: 1,
    borderColor: '#fff',
    borderRadius: 3,
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  checkboxChecked: {
    width: 12,
    height: 12,
    backgroundColor: '#fff',
    borderRadius: 2,
  },
  termsText: {
    color: '#fff',
    fontSize: 14,
  },
});

export default WelcomeScreen; 