import { useRouter } from 'expo-router';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function CoachLoginScreen() {
  // router serve per cambiare schermata via codice
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Accesso Coach</Text>

      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="coach@example.com"
        keyboardType="email-address"
        autoCapitalize="none"
      />

      <Text style={styles.label}>Password</Text>
      <TextInput
        style={styles.input}
        placeholder="••••••••"
        secureTextEntry
      />

      {/* Pulsante per accedere (per ora finto) */}
      <TouchableOpacity
  style={styles.button}
  onPress={() => router.replace('/coach-home')}
>
  <Text style={styles.buttonText}>Accedi come coach</Text>
</TouchableOpacity>


      <Text style={styles.info}>
        Al momento il login è solo di prova: in seguito controlleremo davvero le credenziali.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
    paddingHorizontal: 20,
    paddingTop: 80,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#f9fafb',
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    color: '#e5e7eb',
    marginBottom: 4,
  },
  input: {
    backgroundColor: '#111827',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#f9fafb',
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#22c55e',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
  },
  info: {
    marginTop: 20,
    fontSize: 12,
    color: '#9ca3af',
  },
});
