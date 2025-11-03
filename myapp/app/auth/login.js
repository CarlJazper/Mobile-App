import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from "react-native";
import axios from "axios";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async () => {
    try {
      const res = await axios.post("http://192.168.1.9:8000/api/users/login", {
        email,
        password,
      });

      console.log("✅ Login response:", res.data);

      if (res.status === 200) {
        const { token, user, msg } = res.data;

        Alert.alert("Success", msg);
        await AsyncStorage.setItem("token", token);

        // ✅ Role-based navigation (no fallback)
        if (user.role === "student") {
          router.replace("/user/dashboard/studentDashboard");
        } else if (user.role === "alumni") {
          router.replace("/user/dashboard/alumniDashboard");
        } else if (user.role === "guest") {
          router.replace("/user/dashboard/guestDashboard");
        } else if (user.role === "admin") {
          router.replace("/user/dashboard/adminDashboard");
        }

        setEmail("");
        setPassword("");
      } else {
        Alert.alert("Error", "Unexpected response from server");
      }
    } catch (err) {
      console.log("Login error:", err.response?.data || err.message);
      Alert.alert("Error", err.response?.data?.msg || "Login failed");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Login</Text>

      <TextInput
        style={styles.input}
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />

      {/* Password input with visibility toggle */}
      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.input, { flex: 1, marginBottom: 0 }]}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity
          onPress={() => setShowPassword(!showPassword)}
          style={styles.eyeIcon}
        >
          <Ionicons
            name={showPassword ? "eye-off" : "eye"}
            size={22}
            color="gray"
          />
        </TouchableOpacity>
      </View>

      <Button title="Login" onPress={handleLogin} />

      <TouchableOpacity onPress={() => router.push("/auth/register")}>
        <Text style={styles.registerText}>Don't have an account? Register</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#fff",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    marginBottom: 15,
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    marginBottom: 15,
  },
  eyeIcon: {
    paddingHorizontal: 10,
  },
  registerText: {
    marginTop: 15,
    color: "#1E90FF",
    textAlign: "center",
  },
});
