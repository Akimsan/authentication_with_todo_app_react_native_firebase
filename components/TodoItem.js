import React from "react";
import { View, Text, Button, StyleSheet } from "react-native";

export default function TodoItem({ item, onDelete }) {
  return (
    <View style={styles.item}>
      <Text style={styles.text}>{item.task}</Text>
      <Button title="❌" onPress={() => onDelete(item.id)} />
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 10,
    marginVertical: 5,
    backgroundColor: "#f9f9f9",
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  text: { fontSize: 18 },
});