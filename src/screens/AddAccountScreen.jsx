import React, { useEffect, useState } from 'react';
import {View,Text,Alert,TouchableOpacity,StyleSheet,ActivityIndicator,} from 'react-native';
import { Camera, useCameraDevice, useCodeScanner } from 'react-native-vision-camera';
import { saveSecret } from '../services/storageService';

const AddAccountScreen = ({ navigation }) => {
  const device = useCameraDevice('back');
  const [hasPermission, setHasPermission] = useState(false);
  const [scanned, setScanned] = useState(false);

  useEffect(() => {
    const getPermission = async () => {
      const permission = await Camera.requestCameraPermission();
      setHasPermission(permission === 'granted');
    };
    getPermission();
  }, []);

  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: async (codes) => {
      if (scanned) return;
      setScanned(true);

      const value = codes[0]?.value;
      if (!value) return;

      if (!value.startsWith('otpauth://')) {
        Alert.alert('Invalid QR Code');
        setScanned(false);
        return;
      }

      const secretMatch = value.match(/secret=([^&]+)/);
      if (!secretMatch) {
        Alert.alert('Secret not found');
        setScanned(false);
        return;
      }

      const secret = secretMatch[1];

      await saveSecret('account1', secret);
      Alert.alert('Account Added Successfully');

      navigation.replace('Home');
    },
  });

  if (!device || !hasPermission) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#38BDF8" />
        <Text style={styles.loadingText}>Preparing Camera...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.replace('Home')}>
          <Text style={styles.backText}>Cancel</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Scan QR Code</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.cameraContainer}>
        <Camera style={StyleSheet.absoluteFill} device={device} isActive={true} codeScanner={codeScanner}/>

        <View style={styles.overlay}>
          <View style={styles.qrFrame} />
          <Text style={styles.scanText}>
            Align QR within frame to add account
          </Text>
        </View>
      </View>
    </View>
  );
};

export default AddAccountScreen;
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    height: 70,
    backgroundColor: '#0F172A',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  backText: {
    color: '#38BDF8',
    fontSize: 16,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
  },
  overlay: {
    position: 'absolute',
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#38BDF8',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  scanText: {
    marginTop: 20,
    color: '#FFFFFF',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 10,
    color: '#FFFFFF',
  },
});
