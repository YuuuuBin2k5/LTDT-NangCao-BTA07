import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import type { Post } from '../types/post.types';
import { PostCard } from './PostCard';

interface TrendingPostsMasonryProps {
  posts: Post[];
  isLoading?: boolean;
}

export const TrendingPostsMasonry: React.FC<TrendingPostsMasonryProps> = ({ 
  posts,
  isLoading 
}) => {
  const router = useRouter();

  if (posts.length === 0 && !isLoading) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>📈</Text>
        <Text style={styles.emptyText}>Chưa có bài viết xu hướng mới</Text>
        <Text style={styles.emptySubtext}>
          Hãy tương tác nhiều hơn với các bài viết để tạo nên xu hướng!
        </Text>
      </View>
    );
  }

  // Split posts into two columns for masonry effect
  const leftColumn = posts.filter((_, index) => index % 2 === 0);
  const rightColumn = posts.filter((_, index) => index % 2 === 1);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📈 Xu Hướng Khám Phá</Text>
        <Text style={styles.subtitle}>Gợi ý dựa trên điểm tương tác</Text>
      </View>
      
      <View style={styles.masonryContainer}>
        {/* Left Column */}
        <View style={styles.column}>
          {leftColumn.map(post => (
            <View key={post.id} style={styles.gridItem}>
              <PostCard post={post} onPress={(p) => router.push(`/post/${p.id}` as any)} />
            </View>
          ))}
        </View>

        {/* Right Column */}
        <View style={styles.column}>
          {rightColumn.map(post => (
            <View key={post.id} style={styles.gridItem}>
              <PostCard post={post} onPress={(p) => router.push(`/post/${p.id}` as any)} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  header: {
    paddingHorizontal: 12,
    marginBottom: 16,
    marginTop: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '900',
    color: '#1C1C1E',
  },
  subtitle: {
    fontSize: 13,
    color: '#8E8E93',
    marginTop: 4,
    fontWeight: '500',
  },
  masonryContainer: {
    flexDirection: 'row',
  },
  column: {
    flex: 1,
  },
  gridItem: {
    marginBottom: 0,
    // Note: PostCard already has margins, adjusting container to fit better in 2-col
    transform: [{ scale: 1 }] 
  },
  emptyContainer: {
    padding: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    borderRadius: 24,
    margin: 16,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    borderStyle: 'dashed',
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1C1C1E',
    marginBottom: 4,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
  },
});
