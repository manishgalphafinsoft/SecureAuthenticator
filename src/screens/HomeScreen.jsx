import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { generateOtp } from '../services/totpService';
import { getSecret } from '../services/storageService';
import { authenticateBiometric } from '../services/biometricService';
import JailMonkey from 'jail-monkey';

const HomeScreen = ({ navigation }) => {
  const [otp, setOtp] = useState('');
  const [timer, setTimer] = useState(30);
  const [hasAccount, setHasAccount] = useState(false);

  const intervalRef = useRef(null);

  useEffect(() => {
    if (JailMonkey.isJailBroken()) {
      alert("Device is rooted. App will close.");
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      const success = await authenticateBiometric();
      if (!success) return;

      const secret = await getSecret('account1');

      if (secret) {
        setHasAccount(true);
        updateOtp(secret);
        startTimer(secret);
      } else {
        setHasAccount(false);
      }
    };

    init();

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const updateOtp = (secret) => {
    const newOtp = generateOtp(secret);
    setOtp(newOtp);
  };

  const startTimer = (secret) => {
    intervalRef.current = setInterval(() => {
      setTimer(prev => {
        if (prev <= 1) {
          updateOtp(secret);
          return 30;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <View style={styles.container}>
      {hasAccount ? (
        <>
          <Text style={styles.title}>Secure Authenticator</Text>

          <View style={styles.otpCard}>
            <Text style={styles.otpText}>{otp}</Text>
            <Text style={styles.timerText}>Expires in {timer}s</Text>
          </View>
        </>
      ) : (
        <>
          <Text style={styles.title}>No Account Added</Text>
          <Text style={styles.subText}>
            Scan QR from your bank to add account.
          </Text>
        </>
      )}

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('Add')}
      >
        <Text style={styles.buttonText}>+ Add Account</Text>
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  title: {
    fontSize: 22,
    color: '#FFFFFF',
    marginBottom: 20,
    fontWeight: '600',
  },
  subText: {
    color: '#94A3B8',
    textAlign: 'center',
    marginBottom: 20,
  },
  otpCard: {
    backgroundColor: '#1E293B',
    padding: 30,
    borderRadius: 20,
    alignItems: 'center',
    elevation: 5,
  },
  otpText: {
    fontSize: 42,
    color: '#38BDF8',
    letterSpacing: 6,
    fontWeight: 'bold',
  },
  timerText: {
    marginTop: 10,
    color: '#94A3B8',
  },
  addButton: {
    marginTop: 40,
    backgroundColor: '#38BDF8',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 30,
  },
  buttonText: {
    color: '#0F172A',
    fontWeight: '600',
    fontSize: 16,
  },
});
