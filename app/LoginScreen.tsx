import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  Animated,
  Easing,
  ImageBackground, // ✅ Tambahkan ini
} from "react-native";
import { router } from "expo-router";
import { supabase } from "../lib/supabase";

// --- PALET WARNA COQUETTE ---
const COLORS = {
  sugarCookie: '#DCD3AA', 
  wildRaspberry: '#CD5782', 
  morningMist: '#C7DAD8', 
  mallowFluff: '#F0EEF3', 
};

// --- KONFIGURASI SIMBOL GLITTER ---
const PREMIUM_GLITTER = ['✧', '✦', '☆', '❋', '❃', '⟡']; 
const FALLING_COLORS = [COLORS.wildRaspberry, COLORS.sugarCookie, '#FFFFFF'];
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

// --- KOMPONEN HUJAN GLITTER ---
const FallingGlitters = () => {
  const [particles, setParticles] = useState<Array<{
    x: Animated.Value;
    y: Animated.Value;
    rotation: Animated.Value;
    symbol: string;
    size: number;
    color: string;
    opacity: number;
  }>>([]);

  useEffect(() => {
    const newParticles = Array.from({ length: 20 }).map((_, i) => {
      const x = new Animated.Value(Math.random() * SCREEN_WIDTH);
      const y = new Animated.Value(-50 - Math.random() * 300);
      const rotation = new Animated.Value(Math.random() * 360);
      const duration = 7000 + Math.random() * 8000;
      
      const size = 18 + Math.random() * 18; 
      const color = FALLING_COLORS[Math.floor(Math.random() * FALLING_COLORS.length)];
      const opacity = 0.6 + Math.random() * 0.4;

      Animated.loop(
        Animated.sequence([
          Animated.timing(y, {
            toValue: SCREEN_HEIGHT + 100,
            duration: duration,
            useNativeDriver: true,
            easing: Easing.linear,
          }),
          Animated.timing(y, {
            toValue: -50 - Math.random() * 200,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(x, {
            toValue: Math.random() * SCREEN_WIDTH,
            duration: 0,
            useNativeDriver: true,
          }),
          Animated.timing(rotation, {
            toValue: Math.random() * 360,
            duration: 0,
            useNativeDriver: true,
          }),
        ])
      ).start();

      return { 
        x, 
        y, 
        rotation, 
        symbol: PREMIUM_GLITTER[Math.floor(Math.random() * PREMIUM_GLITTER.length)], 
        size, 
        color,
        opacity
      };
    });

    setParticles(newParticles);
    return () => {
      newParticles.forEach(p => {
        p.x.stopAnimation();
        p.y.stopAnimation();
        p.rotation.stopAnimation();
      });
    };
  }, []);

  return (
    <View style={styles.emojiOverlay} pointerEvents="none">
      {particles.map((p, i) => (
        <Animated.View
          key={i}
          style={[
            styles.emojiWrapper,
            {
              transform: [
                { translateX: p.x },
                { translateY: p.y },
                {
                  rotate: p.rotation.interpolate({
                    inputRange: [0, 360],
                    outputRange: ['0deg', '360deg'],
                  }),
                },
              ],
            },
          ]}
        >
          <Text style={{ fontSize: p.size, color: p.color, opacity: p.opacity }}>
            {p.symbol}
          </Text>
        </Animated.View>
      ))}
    </View>
  );
};

// =========================================================
// --- MAIN APP (LoginScreen) ---
// =========================================================
export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegister, setIsRegister] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert("Data belum lengkap", "Email dan password wajib diisi.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Password tidak valid", "Password minimal 6 karakter.");
      return;
    }

    try {
      setLoading(true);

      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        if (data.session) {
          Alert.alert("Berhasil", "Akun berhasil dibuat.");
          router.replace("/NoteScreen");
        } else {
          Alert.alert("Registrasi Berhasil", "Silakan cek email untuk konfirmasi akun.");
          setIsRegister(false);
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) throw error;

        if (data.session) {
          router.replace("/NoteScreen");
        }
      }
    } catch (error: any) {
      Alert.alert("Gagal", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    // ✅ GANTI View utama dengan ImageBackground
    <ImageBackground 
      // ⚠️ GANTI 'bg_coquette.jpg' dengan nama file gambar kamu yang ada di folder assets
      source={require('../assets/images/bg.jpg')} 
      style={styles.mainContainer} 
      resizeMode="cover"
    >
      
      {/* ✅ Tambahkan Overlay transparan agar teks & tombol tetap terlihat jelas */}
      <View style={styles.overlayContainer}>
        
        {/* CONTENT UI */}
        <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          
          <View style={styles.card}>
            {/* Dekorasi Pita Coquette */}
            <View style={styles.bowContainer}>
              <Text style={styles.bowEmoji}>🎀</Text>
            </View>

            <Text style={styles.icon}>📔</Text>
            
            {/* ✨ JUDUL DENGAN FONT TULISAN SAMBUNG */}
            <Text style={styles.title}>PetalNotes</Text>
            
            <Text style={styles.subtitle}>
              {isRegister ? "Buat akun cantikmu" : "Masuk ke ruang estetikmu"}
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Email"
              placeholderTextColor="#94A3B8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#94A3B8"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            <TouchableOpacity
              style={styles.button}
              onPress={handleAuth}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>
                  {isRegister ? "Daftar" : "Login"}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.switchButton}
              onPress={() => setIsRegister(!isRegister)}
            >
              <Text style={styles.switchText}>
                {isRegister ? "Sudah punya akun? Login" : "Belum punya akun? Daftar"}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>

        {/* LAPISAN GLITTER */}
        <FallingGlitters />
      </View>

    </ImageBackground>
  );
}

// ===== STYLES COQUETTE DENGAN PALET WARNA PREMIUM =====
const styles = StyleSheet.create({
  // ✅ MainContainer diubah menjadi background transparan (warnanya diambil dari foto)
  mainContainer: {
    flex: 1,
  },

  // ✅ Lapisan overlay lembut agar konten terbaca
  overlayContainer: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.55)', // Putih transparan 55% agar estetik
  },

  emojiOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    zIndex: 999, 
    overflow: 'hidden',
  },
  emojiWrapper: {
    position: 'absolute',
  },

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },

  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 32, 
    padding: 28,
    alignItems: "center",
    marginHorizontal: 4,
    shadowColor: COLORS.morningMist, 
    shadowOpacity: 0.35,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
    borderWidth: 1,
    borderColor: COLORS.sugarCookie,
  },

  bowContainer: {
    position: 'absolute',
    top: -24,
    left: '50%',
    marginLeft: -24,
    width: 48,
    height: 48,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.wildRaspberry,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
    borderWidth: 1.5,
    borderColor: COLORS.wildRaspberry,
  },
  bowEmoji: {
    fontSize: 28,
  },

  icon: {
    fontSize: 36,
    marginTop: 4,
    marginBottom: 4,
  },

  // --- STYLE FONT TULISAN SAMBUNG ---
  title: {
    fontFamily: Platform.OS === 'ios' ? 'SnellRoundhand' : 'serif', // Sekarang pakai font bawaan sistem agar tidak error
    fontSize: 44, 
    color: COLORS.wildRaspberry,
    textAlign: "center",
    marginBottom: 2,
    marginTop: -4,
  },

  subtitle: {
    fontFamily: Platform.OS === 'ios' ? 'System' : 'serif',
    color: "#5D5D5D",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 28,
    fontSize: 16,
  },

  input: {
    width: "100%",
    height: 54,
    borderWidth: 2,
    borderColor: COLORS.morningMist,
    borderRadius: 16,
    paddingHorizontal: 18,
    color: "#1E293B",
    backgroundColor: COLORS.mallowFluff,
    marginBottom: 16,
    fontSize: 15,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  button: {
    width: "100%",
    height: 54,
    backgroundColor: COLORS.wildRaspberry,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
    shadowColor: COLORS.wildRaspberry,
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },

  switchButton: {
    marginTop: 24,
    alignItems: "center",
  },

  switchText: {
    color: COLORS.wildRaspberry,
    fontWeight: "600",
    fontSize: 14,
  },
});