import * as Keychain from 'react-native-keychain';

const SERVICE_NAME = 'SecureAuthenticator';

export const saveSecret = async (accountId, secret) => {
  await Keychain.setInternetCredentials(
    SERVICE_NAME,
    accountId,
    secret
  );
};

export const getSecret = async (accountId) => {
  const credentials = await Keychain.getInternetCredentials(
    SERVICE_NAME
  );

  if (credentials) {
    return credentials.password;
  }

  return null;
};
