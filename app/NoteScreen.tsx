import React, { useCallback, useEffect, useState, useRef } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  Easing,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ImageBackground, // ✅ Tambahkan import ini
} from 'react-native';
import { router } from 'expo-router';
import { supabase } from '../lib/supabase';

// --- KONFIGURASI SIMBOL JATUH ESTETIK ---
const ESTHETIC_SYMBOLS = ['✦', '✧', '✿', '♡', '✷', '✶', '❀', '·'];
const PALETTE_COLORS = ['#CD5782', '#DCD3AA']; // Wild Raspberry & Sugar Cookie
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

// --- KOMPONEN HUJAN SIMBOL ESTETIK ---
const FallingEmojis = () => {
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
      const duration = 5000 + Math.random() * 6000;
      
      const size = 20 + Math.random() * 28;
      const color = PALETTE_COLORS[Math.floor(Math.random() * PALETTE_COLORS.length)];
      const opacity = 0.3 + Math.random() * 0.5;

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
        symbol: ESTHETIC_SYMBOLS[Math.floor(Math.random() * ESTHETIC_SYMBOLS.length)], 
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
// --- MAIN APP (NoteScreen) ---
// =========================================================
type Note = {
  id: number;
  user_id: string;
  title: string;
  content: string | null;
  created_at: string;
};

export default function NoteScreen() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [userName, setUserName] = useState<string | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  // Load notes & User Name
  const loadNotes = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) {
        router.replace('/');
        return;
      }

      const name = user.user_metadata?.full_name || 
                   user.user_metadata?.name || 
                   user.email?.split('@')[0] || 
                   'Pengguna';
      setUserName(name);

      const { data, error } = await supabase
        .from('notes')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setNotes(data ?? []);
    } catch (error: any) {
      Alert.alert('Gagal', error?.message || 'Gagal mengambil catatan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    const initialize = async () => {
      if (!mounted) return;
      await loadNotes();
    };
    initialize();
    return () => { mounted = false; };
  }, [loadNotes]);

  const clearForm = () => {
    setTitle('');
    setContent('');
    setEditingId(null);
    setModalVisible(false);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Judul kosong', 'Judul catatan wajib diisi.');
      return;
    }

    try {
      setSaving(true);
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError) throw userError;
      if (!user) {
        Alert.alert('Belum Login', 'Silakan login terlebih dahulu.');
        router.replace('/');
        return;
      }

      if (editingId !== null) {
        // UPDATE (Dari Modal)
        const { data, error } = await supabase
          .from('notes')
          .update({ title: title.trim(), content: content.trim() })
          .eq('id', editingId)
          .eq('user_id', user.id)
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setNotes((prev) => prev.map((n) => (n.id === editingId ? data : n)));
        }
        Alert.alert('Berhasil', 'Catatan diperbarui.');
        clearForm();
      } else {
        // CREATE (Dari Form Atas)
        const { data, error } = await supabase
          .from('notes')
          .insert({ user_id: user.id, title: title.trim(), content: content.trim() })
          .select()
          .single();

        if (error) throw error;
        if (data) {
          setNotes((prev) => [data, ...prev]);
        }
        Alert.alert('Berhasil', 'Catatan ditambahkan.');
        clearForm();
      }
    } catch (error: any) {
      Alert.alert('Gagal', error?.message || 'Gagal menyimpan catatan.');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (note: Note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content ?? '');
    setModalVisible(true);
  };

  const handleDelete = (id: number) => {
    Alert.alert(
      'Hapus Catatan',
      'Yakin ingin menghapus catatan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              const { data: { user }, error: userError } = await supabase.auth.getUser();
              if (userError) throw userError;
              if (!user) {
                router.replace('/');
                return;
              }
              const { error } = await supabase
                .from('notes')
                .delete()
                .eq('id', id)
                .eq('user_id', user.id);

              if (error) throw error;
              setNotes((prev) => prev.filter((n) => n.id !== id));
              if (editingId === id) clearForm();
              Alert.alert('Berhasil', 'Catatan dihapus.');
            } catch (error: any) {
              Alert.alert('Gagal', error?.message || 'Gagal menghapus catatan.');
            }
          },
        },
      ]
    );
  };

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      clearForm();
      setNotes([]);
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Gagal Logout', error?.message || 'Gagal logout.');
    }
  };

  const renderNote = ({ item }: { item: Note }) => (
    <View style={styles.noteCard}>
      <TouchableOpacity style={styles.noteMain} activeOpacity={0.8} onPress={() => handleEdit(item)}>
        <View style={styles.noteTopRow}>
          <Text style={styles.noteTitle}>{item.title}</Text>
          <Text style={styles.noteDate}>
            {new Date(item.created_at).toLocaleString('id-ID', { day: 'numeric', month: 'short' })}
          </Text>
        </View>
        <Text style={styles.noteContent} numberOfLines={3}>
          {item.content || 'Tidak ada isi catatan.'}
        </Text>
      </TouchableOpacity>

      <View style={styles.cardButtons}>
        <TouchableOpacity style={styles.editButton} onPress={() => handleEdit(item)}>
          <Text style={styles.editText}>Edit</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDelete(item.id)}>
          <Text style={styles.deleteText}>Hapus</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    // ✅ Ganti View utama dengan ImageBackground
    <ImageBackground 
      // ⚠️ Ganti 'bg_coquette.jpg' dengan nama file gambar kamu yang ada di folder assets
      source={require('../assets/images/cihuy.jpg')} 
      style={styles.mainContainer} 
      resizeMode="cover"
    >
      {/* ✅ Tambahkan Overlay putih transparan agar konten terbaca jelas */}
      <View style={styles.overlayContainer} />

      {/* CONTENT UI */}
      <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {/* Header Premium dengan Nama User */}
        <View style={styles.header}>
          <View style={styles.userInfoRow}>
            <View style={styles.userAvatar}>
              <Text style={styles.avatarText}>{userName ? userName.charAt(0).toUpperCase() : 'U'}</Text>
            </View>
            <View>
              <Text style={styles.greeting}>Halo, {userName || 'Pengguna'}! 👋</Text>
              <Text style={styles.headerSubtitle}>Simpan catatan istimewamu</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Text style={styles.logoutText}>Keluar</Text>
          </TouchableOpacity>
        </View>

        {/* FORM TAMBAH CATATAN (Inline) */}
        <View style={styles.form}>
          <Text style={styles.formTitle}>➕ Tambah Catatan Baru</Text>
          <TextInput
            style={styles.input}
            placeholder="Tulis judul..."
            placeholderTextColor="#94A3B8"
            value={title}
            onChangeText={setTitle}
            editable={!saving}
          />
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Apa yang ingin kamu tulis?"
            placeholderTextColor="#94A3B8"
            value={content}
            onChangeText={setContent}
            multiline
            textAlignVertical="top"
            editable={!saving}
          />
          <View style={styles.actionRow}>
            <TouchableOpacity
              style={[styles.saveButton, saving && styles.disabledButton]}
              onPress={handleSave}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.saveText}>Simpan Catatan</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* List Header */}
        <View style={styles.listHeader}>
          <Text style={styles.listTitle}>Koleksi Catatan</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{notes.length}</Text>
          </View>
        </View>

        {/* List */}
        {loading ? (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#CD5782" />
            <Text style={styles.loadingText}>Sedang memuat catatan...</Text>
          </View>
        ) : (
          <FlatList
            data={notes}
            renderItem={renderNote}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={notes.length === 0 ? styles.emptyContainer : styles.list}
            ListEmptyComponent={
              <View style={styles.empty}>
                <Text style={styles.emptyIcon}>📄</Text>
                <Text style={styles.emptyTitle}>Catatan masih kosong</Text>
                <Text style={styles.emptyText}>Mulailah menulis hal-hal menarik untuk hari ini.</Text>
              </View>
            }
          />
        )}
      </KeyboardAvoidingView>

      {/* MODAL EDIT CATATAN */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={clearForm}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.formTitle}>✏️ Edit Catatan</Text>
            
            <TextInput
              style={styles.input}
              placeholder="Tulis judul..."
              placeholderTextColor="#94A3B8"
              value={title}
              onChangeText={setTitle}
              editable={!saving}
            />
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Apa yang ingin kamu tulis?"
              placeholderTextColor="#94A3B8"
              value={content}
              onChangeText={setContent}
              multiline
              textAlignVertical="top"
              editable={!saving}
            />
            
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.saveButton, saving && styles.disabledButton]}
                onPress={handleSave}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.saveText}>Simpan Perubahan</Text>
                )}
              </TouchableOpacity>
              
              <TouchableOpacity style={styles.cancelButton} onPress={clearForm} disabled={saving}>
                <Text style={styles.cancelText}>Batal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 🔮 LAPISAN SIMBOL ESTETIK DI PALING DEPAN */}
      <FallingEmojis />

    </ImageBackground>
  );
}

// ===== STYLES PREMIUM & PALET WARNA =====
const styles = StyleSheet.create({
  mainContainer: { 
    flex: 1, 
    // ✅ Background dihapus, karena sekarang memakai ImageBackground
  },

  // ✅ Overlay putih agar foto tidak mengganggu tulisan
  overlayContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.6)', // 60% putih transparan
  },

  // --- STYLE SIMBOL ---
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
    zIndex: 1, // Agar konten berada di atas overlay
  },

  header: {
    backgroundColor: '#DCD3AA', // Sugar Cookie
    paddingTop: Platform.OS === 'ios' ? 60 : 50,
    paddingHorizontal: 20,
    paddingBottom: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#DCD3AA',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  userInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  userAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#CD5782',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 18,
  },
  greeting: {
    color: '#3E3E3E',
    fontSize: 18,
    fontWeight: '700',
  },
  headerSubtitle: {
    color: '#5D5D5D',
    fontSize: 13,
    marginTop: 2,
    fontWeight: '500',
  },
  logoutButton: {
    backgroundColor: '#F0EEF3',
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#C7DAD8',
  },
  logoutText: {
    color: '#4A4A4A',
    fontWeight: '700',
    fontSize: 13,
  },

  form: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -15,
    padding: 20,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 5,
  },
  formTitle: {
    color: '#1E293B',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 16,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#C7DAD8',
    borderRadius: 14,
    paddingHorizontal: 16,
    color: '#0F172A',
    backgroundColor: '#F0EEF3',
    marginBottom: 14,
    fontSize: 15,
  },
  textArea: { height: 100, paddingTop: 16 },
  actionRow: { flexDirection: 'row', gap: 12 },
  saveButton: {
    flex: 1,
    backgroundColor: '#CD5782',
    minHeight: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#CD5782',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  disabledButton: { opacity: 0.6 },
  saveText: { color: '#FFFFFF', fontWeight: '700', fontSize: 16 },
  cancelButton: {
    paddingHorizontal: 20,
    backgroundColor: '#C7DAD8',
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cancelText: { color: '#2C3E50', fontWeight: '700', fontSize: 15 },

  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 12,
  },
  listTitle: { fontSize: 21, fontWeight: '700', color: '#1A1A1A' },
  countBadge: {
    marginLeft: 10,
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#CD5782',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },

  list: { paddingHorizontal: 16, paddingBottom: 30 },
  noteCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#EBEBEB',
  },
  noteMain: { marginBottom: 12 },
  noteTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 6,
  },
  noteTitle: {
    color: '#0F172A',
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
    marginRight: 10,
  },
  noteContent: {
    color: '#475569',
    fontSize: 15,
    lineHeight: 22,
    marginTop: 2,
  },
  noteDate: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: '500',
    marginTop: 4,
  },
  cardButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    borderTopWidth: 1,
    borderTopColor: '#F0EEF3',
    paddingTop: 12,
  },
  editButton: {
    backgroundColor: '#C7DAD8',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 30,
  },
  editText: { color: '#2C3E50', fontWeight: '600', fontSize: 14 },
  deleteButton: {
    backgroundColor: '#F3E1E1',
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: 30,
  },
  deleteText: { color: '#C0392B', fontWeight: '600', fontSize: 14 },

  loading: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: '#64748B', marginTop: 12, fontWeight: '500' },

  emptyContainer: { flexGrow: 1 },
  empty: { alignItems: 'center', paddingHorizontal: 35, paddingTop: 60 },
  emptyIcon: { fontSize: 55, marginBottom: 14, opacity: 0.7 },
  emptyTitle: { color: '#0F172A', fontSize: 20, fontWeight: '700' },
  emptyText: { color: '#64748B', textAlign: 'center', marginTop: 8, lineHeight: 22, fontSize: 15 },

  // --- STYLE MODAL PREMIUM ---
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modalContainer: {
    width: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 32,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
});