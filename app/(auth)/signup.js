import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { useEffect, useState } from "react";
import { createUserWithEmailAndPassword, updateProfile, onAuthStateChanged } from "firebase/auth";
import { auth, db } from "../../constants/firebase";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "expo-router";

export default function Signup() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // already logged in -> go home
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) router.replace("/(tabs)");
    });
    return () => unsub();
  }, []);

  const signup = async () => {
    try {
      if (!name.trim()) return Alert.alert("Missing", "Enter your name");
      if (!email.trim() || !password) return Alert.alert("Missing", "Email and password required");
      if (password.length < 6) return Alert.alert("Weak password", "Password must be at least 6 characters");

      setLoading(true);

      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(cred.user, { displayName: name.trim() });

      await setDoc(doc(db, "users", cred.user.uid), {
        uid: cred.user.uid,
        name: name.trim(),
        email: email.trim(),
        createdAt: serverTimestamp(),
      });

      router.replace("/(tabs)");
    } catch (e) {
      Alert.alert("Signup Failed", e?.message ?? "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create Account</Text>
      <Text style={styles.sub}>Sign up to continue</Text>

      <TextInput placeholder="Name" value={name} onChangeText={setName} style={styles.input} />
      <TextInput placeholder="Email" value={email} onChangeText={setEmail} autoCapitalize="none" style={styles.input} />
      <TextInput placeholder="Password (min 6)" value={password} onChangeText={setPassword} secureTextEntry style={styles.input} />

      <TouchableOpacity style={[styles.button, loading && { opacity: 0.6 }]} onPress={signup} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? "Creating..." : "Create Account"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => router.replace("/login")}>
        <Text style={styles.link}>Back to login</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", padding: 24, backgroundColor: "#fff" },
  title: { fontSize: 30, fontWeight: "800" },
  sub: { marginTop: 6, marginBottom: 24, color: "#666" },
  input: { borderWidth: 1, borderColor: "#ddd", borderRadius: 12, padding: 12, marginBottom: 12, backgroundColor: "#fafafa" },
  button: { backgroundColor: "#111", padding: 14, borderRadius: 12, alignItems: "center", marginTop: 6 },
  buttonText: { color: "#fff", fontSize: 16, fontWeight: "700" },
  link: { marginTop: 18, textAlign: "center", fontWeight: "700" },
});
