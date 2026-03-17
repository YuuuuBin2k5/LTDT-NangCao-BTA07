/**
 * Post card component for displaying posts in feed/carousel
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { OptimizedImage } from '../../../shared/components/OptimizedImage';
import { AvatarWithFrame } from '../../../shared/components/AvatarWithFrame';
import type { Post } from '../types/post.types';

const { width } = Dimensions.get('window');

interface PostCardProps {
  post: Post;
  onPress: (post: Post) => void;
}

export const PostCard: React.FC<PostCardProps> = ({ post, onPress }) => {
  const router = useRouter();
  const firstImage = post.images[0];
  const hasMultipleImages = post.images.length > 1;

  // Format time ago
  const getTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Vừa xong';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}p`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} ngày`;
    return date.toLocaleDateString('vi-VN');
  };

  const handleHashtagPress = (hashtag: string) => {
    router.push(`/hashtag/${hashtag}` as any);
  };

  const renderContentWithHashtags = () => {
    const parts = post.content.split(/(#\w+)/g);
    
    return (
      <Text style={styles.postContent} numberOfLines={3}>
        {parts.map((part, index) => {
          if (part.startsWith('#')) {
            const hashtag = part.substring(1);
            return (
              <Text
                key={index}
                style={styles.hashtag}
                onPress={(e) => {
                  e.stopPropagation();
                  handleHashtagPress(hashtag);
                }}
              >
                {part}
              </Text>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  return (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => onPress(post)}
      activeOpacity={0.9}
    >
      {/* Header with User Info */}
      <View style={styles.header}>
        <AvatarWithFrame
          uri={post.user.avatarUrl || ''}
          frame={post.user.selectedFrame}
          size={42}
        />
        <View style={styles.userDetails}>
          <Text style={styles.userName}>{post.user.nickName}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.timeAgo}>{getTimeAgo(post.createdAt)}</Text>
            {post.locationName && (
              <>
                <View style={styles.dot} />
                <Text style={styles.locationText} numberOfLines={1}>
                  {post.locationName}
                </Text>
              </>
            )}
          </View>
        </View>
        <TouchableOpacity style={styles.moreButton}>
          <Ionicons name="ellipsis-horizontal" size={20} color="#8E8E93" />
        </TouchableOpacity>
      </View>

      {/* Main Image */}
      {firstImage && (
        <View style={styles.imageContainer}>
          <OptimizedImage 
            uri={firstImage.imageUrl}
            style={styles.image}
            contentFit="cover"
          />
          {hasMultipleImages && (
            <View style={styles.multipleImagesBadge}>
              <Ionicons name="layers" size={12} color="#fff" style={{ marginRight: 4 }} />
              <Text style={styles.multipleImagesText}>1/{post.images.length}</Text>
            </View>
          )}
        </View>
      )}

      {/* Content & Actions */}
      <View style={styles.contentPadding}>
        {/* Post text */}
        <View style={styles.textContent}>
          {renderContentWithHashtags()}
        </View>

        {/* Action Row */}
        <View style={styles.actionRow}>
          <View style={styles.leftActions}>
            <View style={styles.actionItem}>
              <Ionicons 
                name={post.isLiked ? "heart" : "heart-outline"} 
                size={22} 
                color={post.isLiked ? "#FF2D55" : "#636366"} 
              />
              <Text style={[styles.actionLabel, post.isLiked && styles.activeActionLabel]}>
                {post.likeCount}
              </Text>
            </View>
            <View style={styles.actionItem}>
              <Ionicons name="chatbubble-outline" size={20} color="#636366" />
              <Text style={styles.actionLabel}>{post.commentCount}</Text>
            </View>
          </View>
          <View style={styles.rightActions}>
            <View style={styles.viewCountItem}>
              <Ionicons name="eye-outline" size={18} color="#AEAEB2" />
              <Text style={styles.viewCountText}>{post.viewCount}</Text>
            </View>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginHorizontal: 16,
    marginVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  userDetails: {
    marginLeft: 12,
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeAgo: {
    fontSize: 13,
    color: '#8E8E93',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#C7C7CC',
    marginHorizontal: 6,
  },
  locationText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '500',
    maxWidth: width * 0.4,
  },
  moreButton: {
    padding: 4,
  },
  imageContainer: {
    width: '100%',
    height: 280,
    backgroundColor: '#F2F2F7',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  multipleImagesBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  multipleImagesText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
  contentPadding: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
  },
  textContent: {
    marginBottom: 14,
  },
  postContent: {
    fontSize: 15,
    color: '#3A3A3C',
    lineHeight: 22,
  },
  hashtag: {
    color: '#007AFF',
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: '#F2F2F7',
    paddingTop: 14,
  },
  leftActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#636366',
  },
  activeActionLabel: {
    color: '#FF2D55',
  },
  rightActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewCountItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewCountText: {
    fontSize: 13,
    color: '#AEAEB2',
    fontWeight: '500',
  },
});
