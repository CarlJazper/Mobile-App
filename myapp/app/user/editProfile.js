import React, { useEffect, useState } from "react";
import {
	View,
	Text,
	TextInput,
	Image,
	StyleSheet,
	TouchableOpacity,
	Button,
	ActivityIndicator,
	Alert,
	ScrollView,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";

const API_URL = "http://192.168.1.9:8000/api/users/profile";

export default function EditProfile() {
	const router = useRouter();
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);

	// Profile states
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [image, setImage] = useState(null);
	const [role, setRole] = useState("");

	// Student-related fields
	const [studentId, setStudentId] = useState("");
	const [course, setCourse] = useState("");
	const [yearLevel, setYearLevel] = useState("");
	const [section, setSection] = useState("");

	// For controlling editability
	const [canEditName, setCanEditName] = useState(true);

	// ✅ Fetch current user data
	const fetchProfile = async () => {
		try {
			const token = await AsyncStorage.getItem("token");
			if (!token) {
				Alert.alert("Not logged in", "Please log in first.");
				router.replace("/auth/login");
				return;
			}

			const res = await axios.get(API_URL, {
				headers: { Authorization: `Bearer ${token}` },
			});
			const user = res.data;

			setFirstName(user.firstName || "");
			setLastName(user.lastName || "");
			setEmail(user.email || "");
			setImage(user.profileImage || null);
			setRole(user.role || "");
			setStudentId(user.studentId || "");
			setCourse(user.course || "");
			setYearLevel(user.yearLevel ? String(user.yearLevel) : "");
			setSection(user.section || "");

			// 🔒 Disable editing for student/alumni users
			if (user.studentId) {
				setCanEditName(false);
			}
		} catch (err) {
			console.error(err);
			Alert.alert("Error", "Failed to load profile.");
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => {
		fetchProfile();
	}, []);

	// Pick profile image
	const pickImage = async () => {
		const result = await ImagePicker.launchImageLibraryAsync({
			mediaTypes: ImagePicker.MediaTypeOptions.Images,
			quality: 1,
		});
		if (!result.canceled) {
			setImage(result.assets[0]);
		}
	};

	// ✅ Submit update
	const handleUpdate = async () => {
		setSubmitting(true);
		try {
			const token = await AsyncStorage.getItem("token");
			if (!token) {
				Alert.alert("Not logged in", "Please log in first.");
				router.replace("/auth/login");
				return;
			}

			const formData = new FormData();

			formData.append("firstName", firstName || "");
			formData.append("lastName", lastName || "");
			formData.append("email", email || "");
			if (password) formData.append("password", password);

			if (studentId) formData.append("studentId", studentId);
			if (course) formData.append("course", course);
			if (yearLevel) formData.append("yearLevel", yearLevel);
			if (section) formData.append("section", section);

			if (image && image.uri && !image.uri.startsWith("http")) {
				formData.append("profileImage", {
					uri: image.uri,
					name: "profile.jpg",
					type: "image/jpeg",
				});
			}

			const res = await axios.put(API_URL, formData, {
				headers: {
					Authorization: `Bearer ${token}`,
					"Content-Type": "multipart/form-data",
				},
			});

			Alert.alert("Success", res.data.msg || "Profile updated successfully");
			router.replace("/user/userProfile");
		} catch (err) {
			console.error("Update Error:", err.response?.data || err.message);
			Alert.alert(
				"Error",
				err.response?.data?.msg || "Failed to update profile"
			);
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) {
		return (
			<View style={styles.loader}>
				<ActivityIndicator size="large" color="#007bff" />
			</View>
		);
	}

	return (
		<ScrollView contentContainerStyle={styles.container}>
			<Text style={styles.title}>Edit Profile</Text>

			{/* 🔒 Disable these if canEditName = false */}
			<TextInput
				style={[styles.input, !canEditName && styles.disabledInput]}
				placeholder="First Name"
				value={firstName}
				onChangeText={setFirstName}
				editable={canEditName}
			/>

			<TextInput
				style={[styles.input, !canEditName && styles.disabledInput]}
				placeholder="Last Name"
				value={lastName}
				onChangeText={setLastName}
				editable={canEditName}
			/>

			<TextInput
				style={[styles.input, !canEditName && styles.disabledInput]}
				placeholder="Email"
				value={email}
				onChangeText={setEmail}
				keyboardType="email-address"
				autoCapitalize="none"
				editable={canEditName}
			/>

			<TextInput
				style={styles.input}
				placeholder="Password (leave blank to keep)"
				value={password}
				onChangeText={setPassword}
				secureTextEntry
			/>

			{studentId ? (
				<>
					<Text style={styles.sectionHeader}>Student Information</Text>
					<TextInput
						style={styles.input}
						placeholder="Student ID"
						value={studentId}
						editable={false}
					/>
					<TextInput
						style={styles.input}
						placeholder="Course"
						value={course}
						editable={false}
					/>
					<TextInput
						style={styles.input}
						placeholder="Year Level"
						value={yearLevel}
						editable={false}
					/>
					<TextInput
						style={styles.input}
						placeholder="Section"
						value={section}
						editable={false}
					/>
				</>
			) : null}

			<TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
				<Text>{image ? "Change Image" : "Pick Profile Image"}</Text>
			</TouchableOpacity>

			{image && (
				<Image
					source={{
						uri: typeof image === "string" ? image : image.uri,
					}}
					style={styles.image}
				/>
			)}

			{role && <Text style={styles.role}>Role: {role}</Text>}

			<Button
				title={submitting ? "Updating..." : "Update Profile"}
				onPress={handleUpdate}
				disabled={submitting}
			/>
		</ScrollView>
	);
}

const styles = StyleSheet.create({
	container: {
		flexGrow: 1,
		backgroundColor: "#f2f5f7",
		padding: 20,
	},
	title: {
		fontSize: 24,
		fontWeight: "bold",
		marginBottom: 20,
		textAlign: "center",
	},
	sectionHeader: {
		fontSize: 16,
		fontWeight: "600",
		marginTop: 10,
		marginBottom: 5,
		color: "#333",
	},
	input: {
		borderWidth: 1,
		borderColor: "#ccc",
		borderRadius: 8,
		padding: 10,
		marginBottom: 15,
		backgroundColor: "#fff",
	},
	disabledInput: {
		backgroundColor: "#e8e8e8",
		color: "#777",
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
		borderRadius: 50,
		marginBottom: 15,
		alignSelf: "center",
	},
	role: {
		fontSize: 16,
		marginBottom: 20,
		color: "#444",
		fontStyle: "italic",
		textAlign: "center",
	},
	loader: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
	},
});
