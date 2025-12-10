// app/coach-add-client.tsx
import { useRouter } from 'expo-router';
import { nanoid } from 'nanoid/non-secure';
import { useEffect, useState } from 'react';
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
    getCurrentUser,
    saveClientProfiles,
} from '../storage/auth';

export default function CoachAddClientScreen() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [coach, setCoach] = useState<CurrentUser | null>(null);

  useEffect(() => {
    const load = async () => {
      const current = await getCurrentUser();
      if (!current || current.role !== 'coach') {
        Alert.alert(
          'Errore',
          'Devi essere loggato come coach per aggiungere clienti.'
        );
        router.push('/');
        return;
      }
      setCoach(current);
    };
    load();
  }, []);

  const handleSave = async () => {
    if (!coach) return;

    if (!name.trim() || !email.trim()) {
      Alert.alert('Attenzione', 'Nome ed email sono obbligatori.');
      return;
    }

    try {
      const allClients = await getClientProfiles();

      const existing = allClients.find(
        (c) => c.email.toLowerCase() === email.trim().toLowerCase()
      );

      if (existing) {
        Alert.alert(
          'Già esistente',
          'Esiste già un cliente con questa email. Il cliente può registrarsi usando questa email.'
        );
        return;
      }

      const newClient: ClientProfile = {
        id: `cl_${nanoid(8)}`,
        email: email.trim().toLowerCase(),
        name: name.trim(),
        coachId: coach.userId,
      };

      const updated = [...allClients, newClient];
      await saveClientProfiles(updated);

      Alert.alert(
        'Cliente creato',
        'Il cliente può ora registrarsi usando questa email.',
        [
          {
            text: 'Ok',
            onPress: () => router.push('/coach-home'),
          },
        ]
      );
    } catch (error) {
      console.error('Errore salvataggio cliente', error);
      Alert.alert('Errore', 'Impossibile creare il cliente in questo momento.');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Aggiungi cliente</Text>
      <Text style={styles.subtitle}>
        Inserisci nome ed email del cliente. Il cliente userà questa email per registrarsi.
      </Text>

      <Text style={styles.label}>Nome cliente</Text>
      <TextInput
        style={styles.input}
        placeholder="Es. Mario Rossi"
        placeholderTextColor="#6b7280"
        value={name}
        onChangeText={setName}
      />

      <Text style={styles.label}>Email cliente</Text>
      <TextInput
        style={styles.input}
        placeholder="esempio@mail.com"
        placeholderTextColor="#6b7280"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
        <Text style={styles.saveButtonText}>Crea cliente</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push('/coach-home')}
      >
        <Text style={styles.backButtonText}>Annulla</Text>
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
  saveButton: {
    backgroundColor: '#22c55e',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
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
