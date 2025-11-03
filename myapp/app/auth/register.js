import React, { useState } from "react";
import {
	View,
	Text,
	TextInput,
	Button,
	StyleSheet,
	Alert,
	Image,
	TouchableOpacity,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import axios from "axios";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Picker } from "@react-native-picker/picker";

export default function Register() {
	const router = useRouter();

	// Updated to match backend fields
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [showPassword, setShowPassword] = useState(false);
	const [image, setImage] = useState(null);
	const [role, setRole] = useState("guest");
	const [studentId, setStudentId] = useState("");
	const [birthdate, setBirthdate] = useState("");
	const [isVerified, setIsVerified] = useState(false);

	const pickImage = async () => {
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			quality: 1,
		});
		if (!result.canceled) {
			setImage(result.assets[0]);
		}
	};

	// ✅ Verify student/alumni record before registration
	const verifyStudent = async () => {
		if (!studentId || !birthdate) {
			return Alert.alert("Error", "Please enter both ID and birthdate");
		}
		try {
			const res = await axios.post(
				"http://192.168.1.9:8000/api/students/verify",
				{ studentId, birthdate }
			);
			const data = res.data;

			// Prefill first/last name and email from backend response
			const [fName, lName] = data.fullName.split(" ");
			setFirstName(fName || "");
			setLastName(lName || "");
			setEmail(data.email || "");
			setIsVerified(true);
			Alert.alert("✅ Verified", "Student record found and prefilled!");
		} catch (err) {
			setIsVerified(false);
			Alert.alert("Error", err.response?.data?.msg || "Student not found");
		}
	};

	// ✅ Register function
	const handleRegister = async () => {
		if ((role === "student" || role === "alumni") && !isVerified) {
			return Alert.alert("Error", "Please verify your ID before registering.");
		}

		try {
			const formData = new FormData();
			formData.append("firstName", firstName);
			formData.append("lastName", lastName);
			formData.append("email", email);
			formData.append("password", password);
			formData.append("role", role);

			if (role === "student" || role === "alumni") {
				formData.append("studentId", studentId);
				formData.append("birthdate", birthdate);
			}

			if (image) {
				formData.append("profileImage", {
					uri: image.uri,
					name: "profile.jpg",
					type: "image/jpeg",
				});
			}

			const res = await axios.post(
				"http://192.168.1.9:8000/api/users/register",
				formData,
				{ headers: { "Content-Type": "multipart/form-data" } }
			);

			Alert.alert("Success", res.data.msg);
			router.replace("/auth/login");
		} catch (err) {
			console.log("Registration error:", err.response?.data || err.message);
			Alert.alert("Error", err.response?.data?.msg || "Registration failed");
		}
	};

	return (
		<View style={styles.container}>
			<Text style={styles.title}>Register</Text>

			{/* Role Picker */}
			<Text style={styles.label}>Select your role:</Text>
			<View style={styles.pickerContainer}>
				<Picker
					selectedValue={role}
					onValueChange={(itemValue) => {
						setRole(itemValue);
						setIsVerified(false);
					}}
					style={{ height: 50, width: "100%" }}
				>
					<Picker.Item label="Guest" value="guest" />
					<Picker.Item label="Student" value="student" />
					<Picker.Item label="Alumni" value="alumni" />
				</Picker>
			</View>

			{/* Student/alumni extra fields */}
			{(role === "student" || role === "alumni") && (
				<>
					<TextInput
						style={styles.input}
						placeholder="Student ID"
						value={studentId}
						onChangeText={setStudentId}
					/>
					<TextInput
						style={styles.input}
						placeholder="Birthdate (YYYY-MM-DD)"
						value={birthdate}
						onChangeText={setBirthdate}
					/>
					<Button title="Verify ID" onPress={verifyStudent} />
				</>
			)}

			{/* Name fields (split for backend) */}
			<TextInput
				style={styles.input}
				placeholder="First Name"
				value={firstName}
				onChangeText={setFirstName}
				editable={role === "guest"} // locked if prefilled
			/>
			<TextInput
				style={styles.input}
				placeholder="Last Name"
				value={lastName}
				onChangeText={setLastName}
				editable={role === "guest"} // locked if prefilled
			/>

			<TextInput
				style={styles.input}
				placeholder="Email"
				value={email}
				onChangeText={setEmail}
				keyboardType="email-address"
				autoCapitalize="none"
				editable={role === "guest"} // locked if verified student
			/>

			{/* Password input */}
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

			{/* Profile Image */}
			<TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
				<Text>{image ? "Change Image" : "Pick Profile Image"}</Text>
			</TouchableOpacity>
			{image && <Image source={{ uri: image.uri }} style={styles.image} />}

			<Button title="Register" onPress={handleRegister} />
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
	eyeIcon: { paddingHorizontal: 10 },
	label: { marginBottom: 5, fontWeight: "600" },
	pickerContainer: {
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		marginBottom: 15,
	},
	imagePicker: {
		padding: 10,
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		marginBottom: 15,
		alignItems: "center",
	},
	image: {
		width: 100,
		height: 100,
		marginBottom: 15,
		borderRadius: 50,
		alignSelf: "center",
	},
});
