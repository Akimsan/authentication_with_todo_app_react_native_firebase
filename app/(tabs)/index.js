import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { signOut, onAuthStateChanged } from "firebase/auth";
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  setDoc,
  serverTimestamp,
  query,
  orderBy,
} from "firebase/firestore";
import { auth, db } from "../../constants/firebase";

export default function HomeTab() {
  const router = useRouter();

  const [userEmail, setUserEmail] = useState("");
  const [uid, setUid] = useState("");

  const [task, setTask] = useState("");
  const [todos, setTodos] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  const [adding, setAdding] = useState(false);

  // ✅ AUTH GUARD
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace("/login");
        return;
      }
      setUserEmail(user.email ?? "");
      setUid(user.uid);
    });

    return () => unsub();
  }, []);

  // ✅ per-user todos: users/{uid}/todos
  const todosRef = useMemo(() => {
    if (!uid) return null;
    return collection(db, "users", uid, "todos");
  }, [uid]);

  useEffect(() => {
    if (!todosRef) return;

    const q = query(todosRef, orderBy("createdAt", "desc"));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        setTodos(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })));
        setLoadingList(false);
      },
      (err) => {
        setLoadingList(false);
        Alert.alert("Firestore Error", err?.message ?? "Unknown error");
      }
    );

    return () => unsub();
  }, [todosRef]);

  const logout = async () => {
    try {
      await signOut(auth);
      router.replace("/login");
    } catch (e) {
      Alert.alert("Logout failed", e?.message ?? "Unknown error");
    }
  };

  const addTodo = async () => {
    if (!task.trim() || !todosRef) return;

    try {
      setAdding(true);
      await addDoc(todosRef, {
        task: task.trim(),
        completed: false,
        createdAt: serverTimestamp(),
      });
      setTask("");
    } catch (e) {
      Alert.alert("Add failed", e?.message ?? "Unknown error");
    } finally {
      setAdding(false);
    }
  };

  const toggleComplete = async (id, completed) => {
    if (!uid) return;
    try {
      await setDoc(doc(db, "users", uid, "todos", id), { completed: !completed }, { merge: true });
    } catch (e) {
      Alert.alert("Update failed", e?.message ?? "Unknown error");
    }
  };

  const deleteTodo = async (id) => {
    if (!uid) return;
    try {
      await deleteDoc(doc(db, "users", uid, "todos", id));
    } catch (e) {
      Alert.alert("Delete failed", e?.message ?? "Unknown error");
    }
  };

  // ✅ NAV BAR background color
  const navBg = "#111"; // 👈 change this color (ex: "#2563eb")

  return (
    <View style={styles.page}>
      {/* ✅ NAVBAR */}
      <View style={[styles.navbar, { backgroundColor: navBg }]}>
        <Text style={styles.navLeft}>ToDo</Text>

        <Text style={styles.navCenter} numberOfLines={1}>
          {userEmail}
        </Text>

        <TouchableOpacity onPress={logout} hitSlop={10}>
          <Text style={styles.navRight}>Logout</Text>
        </TouchableOpacity>
      </View>

      {/* ✅ TODO UI BELOW NAVBAR */}
      <View style={styles.container}>
        <View style={styles.row}>
          <TextInput
            style={styles.input}
            placeholder="Enter a task..."
            value={task}
            onChangeText={setTask}
            onSubmitEditing={addTodo}
          />
          <TouchableOpacity style={[styles.addBtn, adding && { opacity: 0.6 }]} onPress={addTodo} disabled={adding}>
            <Text style={styles.addBtnText}>{adding ? "..." : "Add"}</Text>
          </TouchableOpacity>
        </View>

        {loadingList ? (
          <View style={{ paddingTop: 20 }}>
            <ActivityIndicator />
          </View>
        ) : (
          <FlatList
            data={todos}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 40 }}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <TouchableOpacity style={{ flex: 1 }} onPress={() => toggleComplete(item.id, item.completed)}>
                  <Text style={[styles.text, item.completed && styles.doneText]}>{item.task}</Text>
                </TouchableOpacity>

                <TouchableOpacity onPress={() => deleteTodo(item.id)} hitSlop={10}>
                  <Text style={styles.deleteText}>✖</Text>
                </TouchableOpacity>
              </View>
            )}
            ListEmptyComponent={<Text style={{ marginTop: 16, color: "#666" }}>No tasks yet. Add one 👆</Text>}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#fff" },

  navbar: {
    height: 56,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#222",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  navLeft: { color: "#fff", fontSize: 18, fontWeight: "900" },
  navCenter: { flex: 1, textAlign: "center", color: "#fff", fontWeight: "700" },
  navRight: { color: "#fff", fontWeight: "900" },

  container: { flex: 1, padding: 20, paddingTop: 16 },

  row: { flexDirection: "row", gap: 10, marginBottom: 14 },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ddd",
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#fafafa",
  },
  addBtn: {
    backgroundColor: "#111",
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: "center",
  },
  addBtnText: { color: "#fff", fontWeight: "900" },

  item: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#eee",
    borderRadius: 12,
    marginTop: 10,
    backgroundColor: "#fff",
  },
  text: { fontSize: 16, fontWeight: "700" },
  doneText: { textDecorationLine: "line-through", color: "#999" },
  deleteText: { marginLeft: 14, fontSize: 16, fontWeight: "900", color: "#111" },
});
