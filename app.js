import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, FlatList, Image, TouchableOpacity, TextInput, SafeAreaView, ActivityIndicator, StatusBar } from 'react-native';
import axios from 'axios';

const API_URL = 'https://api.mangadex.org';

export default function App() {
  const [mangas, setMangas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => {
    fetchMangas();
  }, [page, search]);

  const fetchMangas = async () => {
    setLoading(true);
    try {
      const limit = 20;
      const offset = page * limit;
      
      // Gọi API MangaDex: Lấy truyện, kèm ảnh bìa
      let url = `${API_URL}/manga?limit=${limit}&offset=${offset}&includes[]=cover_art&order[latestUploadedChapter]=desc`;
      
      // Nếu có tìm kiếm
      if (search.trim() !== '') {
        url = `${API_URL}/manga?title=${encodeURIComponent(search)}&limit=${limit}&offset=${offset}&includes[]=cover_art`;
      }

      const res = await axios.get(url);
      
      const formattedData = res.data.data.map(item => {
        const coverRel = item.relationships.find(rel => rel.type === 'cover_art');
        const coverFileName = coverRel?.attributes?.fileName;
        
        // Link ảnh bìa MangaDex
        const imageUrl = coverFileName 
          ? `https://uploads.mangadex.org/covers/${item.id}/${coverFileName}.256.jpg`
          : 'https://via.placeholder.com/256x350?text=No+Cover';
          
        // Lấy tên tiếng Anh hoặc tiếng Nhật
        const title = item.attributes.title.en || item.attributes.title.ja || Object.values(item.attributes.title)[0] || 'Unknown';
        
        return { id: item.id, title, imageUrl };
      });

      setMangas(formattedData);
    } catch (e) {
      console.error("Lỗi API:", e);
    }
    setLoading(false);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card}>
      <Image source={{ uri: item.imageUrl }} style={styles.cover} />
      <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <View style={styles.header}>
        <Text style={styles.headerTitle}>MangaPro</Text>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Tìm truyện (VD: One Piece)..."
          placeholderTextColor="#888"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={() => setPage(0)}
        />
      </View>

      {loading ? (
        <View style={styles.center}><ActivityIndicator size="large" color="#ff4757" /></View>
      ) : (
        <FlatList
          data={mangas}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.list}
        />
      )}

      {/* Phân trang */}
      <View style={styles.pagination}>
        <TouchableOpacity style={styles.pageBtn} onPress={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}>
          <Text style={styles.pageText}>Trước</Text>
        </TouchableOpacity>
        <Text style={styles.pageNum}>Trang {page + 1}</Text>
        <TouchableOpacity style={styles.pageBtn} onPress={() => setPage(p => p + 1)} disabled={mangas.length < 20}>
          <Text style={styles.pageText}>Sau</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0a0a0a' },
  header: { padding: 15, alignItems: 'center', backgroundColor: '#151515' },
  headerTitle: { color: '#ff4757', fontSize: 24, fontWeight: 'bold' },
  searchContainer: { padding: 10, backgroundColor: '#151515' },
  searchInput: { backgroundColor: '#222', borderRadius: 10, padding: 12, color: '#fff', fontSize: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 10 },
  row: { justifyContent: 'space-between', marginBottom: 15 },
  card: { width: '48%', backgroundColor: '#151515', borderRadius: 10, overflow: 'hidden' },
  cover: { width: '100%', height: 220, backgroundColor: '#222' },
  title: { color: '#fff', padding: 10, fontSize: 14, fontWeight: 'bold' },
  pagination: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 15, backgroundColor: '#151515', borderTopWidth: 1, borderColor: '#222' },
  pageBtn: { padding: 10, backgroundColor: '#ff4757', borderRadius: 8 },
  pageText: { color: '#fff', fontWeight: 'bold' },
  pageNum: { color: '#aaa' }
});
