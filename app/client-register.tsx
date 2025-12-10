// app/client-register.tsx
import { useRouter } from 'expo-router';
import { nanoid } from 'nanoid/non-secure';
import { useState } from 'react';
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import {
    ClientProfile,
    CurrentUser,
    getClientProfiles,
    getUsers,
    saveClientProfiles,
    saveUsers,
    setCurrentUser,
    User,
} from '../storage/auth';

export default function ClientRegisterScreen() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Attenzione', 'Email e password sono obbligatorie.');
      return;
    }

    try {
      const normEmail = email.trim().toLowerCase();

      const allClients = await getClientProfiles();
      const client = allClients.find(
        (c) => c.email.toLowerCase() === normEmail
      );

      if (!client) {
        Alert.alert(
          'Invito non trovato',
          'Non risulta nessun invito per questa email. Contatta il tuo coach.'
        );
        return;
      }

      // se ha già userId, significa che è già registrato
      if (client.userId) {
        Alert.alert(
          'Già registrato',
          'Questa email è già registrata. Prova ad accedere invece.'
        );
        return;
      }

      const users = await getUsers();
      const existingUser = users.find(
        (u) => u.email.toLowerCase() === normEmail
      );
      if (existingUser) {
        Alert.alert(
          'Utente già esistente',
          'Esiste già un utente con questa email.'
        );
        return;
      }

      // crea nuovo user client
      const newUser: User = {
        id: `u_${nanoid(8)}`,
        email: normEmail,
        password: password, // demo, NON sicuro
        role: 'client',
      };

      const updatedUsers = [...users, newUser];

      // collega clientProfile a user
      const updatedClients: ClientProfile[] = allClients.map((c) =>
        c.id === client.id ? { ...c, userId: newUser.id } : c
      );

      await saveUsers(updatedUsers);
      await saveClientProfiles(updatedClients);

      const current: CurrentUser = {
        userId: newUser.id,
        email: newUser.email,
        role: 'client',
      };
      await setCurrentUser(current);

      Alert.alert('Registrazione completata', 'Benvenuto!', [
        {
          text: 'Vai alla dashboard',
          onPress: () => router.push('/client-home'),
        },
      ]);
    } catch (error) {
      console.error('Errore registrazione cliente', error);
      Alert.alert(
        'Errore',
        'Impossibile completare la registrazione in questo momento.'
      );
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Registrazione cliente</Text>
      <Text style={styles.subtitle}>
        Inserisci l&apos;email che il tuo coach ha usato per invitarti e scegli una password.
      </Text>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="esempio@mail.com"
        placeholderTextColor="#6b7280"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="Scegli una password"
        placeholderTextColor="#6b7280"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.registerButton} onPress={handleRegister}>
        <Text style={styles.registerButtonText}>Registrati</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push('/')}
      >
        <Text style={styles.backButtonText}>Torna alla home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingHorizontal: 20,
    paddingTop: 60,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#f9fafb',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 13,
    color: '#9ca3af',
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    color: '#e5e7eb',
    marginBottom: 4,
    marginTop: 8,
  },
  input: {
    backgroundColor: '#020617',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#1f2937',
    color: '#e5e7eb',
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  registerButton: {
    backgroundColor: '#3b82f6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  registerButtonText: {
    color: '#f9fafb',
    fontWeight: '600',
    fontSize: 14,
  },
  backButton: {
    backgroundColor: '#374151',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  backButtonText: {
    color: '#f9fafb',
    fontSize: 13,
  },
});
