import { useRouter } from 'expo-router';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HomeScreen() {
  // router ci permette di cambiare schermata via codice
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App Palestra</Text>
      <Text style={styles.subtitle}>Coach & Cliente</Text>

      <Text style={styles.text}>
        Qui costruiremo la gestione delle schede di allenamento.
      </Text>

      <View style={styles.buttonsContainer}>
        {/* Pulsante per i coach */}
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.push('/coach-login')}
        >
          <Text style={styles.buttonText}>Sono un coach</Text>
        </TouchableOpacity>

        {/* Pulsante per i clienti */}
        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={() => router.push('/client-login')}
        >
          <Text style={styles.buttonText}>Sono un cliente</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f9fafb',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
    color: '#9ca3af',
    marginBottom: 16,
  },
  text: {
    fontSize: 14,
    color: '#e5e7eb',
    textAlign: 'center',
  },
  buttonsContainer: {
    marginTop: 32,
    gap: 12,
    width: '100%',
  },
  button: {
    backgroundColor: '#22c55e', // verde
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButton: {
    backgroundColor: '#3b82f6', // blu
  },
  buttonText: {
    color: '#f9fafb',
    fontSize: 16,
    fontWeight: '600',
  },
});
