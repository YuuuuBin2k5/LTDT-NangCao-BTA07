/**
 * PostDetailScreen - Full post detail view with Premium UI
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { postService } from '../services/post.service';
import type { Post, Comment } from '../types/post.types';
import { ImageCarousel } from '../components/ImageCarousel';
import { LikeButton } from '../components/LikeButton';
import { CommentList } from '../components/CommentList';
import { CommentInput } from '../components/CommentInput';
import { LikeListModal } from '../components/LikeListModal';
import { useHeaderHeight } from '@react-navigation/elements';
import { usePostInteractions } from '../hooks/usePostInteractions';
import { useAuth } from '../../../store/contexts';
import { AvatarWithFrame } from '../../../shared/components/AvatarWithFrame';

const { width } = Dimensions.get('window');

export const PostDetailScreen: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const headerHeight = useHeaderHeight();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [showLikeList, setShowLikeList] = useState(false);

  const { toggleLike, addComment, deleteComment, isLiking, isCommenting } = usePostInteractions(
    post?.id || 0
  );

  useEffect(() => {
    loadPost();
    loadComments();
  }, [id]);

  const loadPost = async () => {
    if (!id) return;

    setIsLoading(true);
    setError(null);

    try {
      const data = await postService.getPost(parseInt(id));
      setPost(data);
    } catch (err) {
      setError(err as Error);
      Alert.alert('Lỗi', 'Không thể tải bài viết');
    } finally {
      setIsLoading(false);
    }
  };

  const loadComments = async () => {
    if (!id) return;

    try {
      const data = await postService.getComments(parseInt(id));
      setComments(data.content);
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  };

  const onLike = async () => {
    if (!post) return;
    
    const success = await toggleLike(post.isLiked);
    if (success) {
      loadPost();
    }
  };

  const onComment = async (content: string) => {
    if (!post) return;
    
    const comment = await addComment(content);
    if (comment) {
      loadComments();
      loadPost();
    }
  };

  const onDeleteComment = async (commentId: number) => {
    const success = await deleteComment(commentId);
    if (success) {
      loadComments();
      loadPost();
    }
  };

  const handleMenuPress = () => {
    Alert.alert(
      'Tùy chọn',
      'Chọn hành động cho bài viết này',
      [
        { text: 'Chỉnh sửa', onPress: handleEditPost },
        { text: 'Xóa bài viết', onPress: handleDeletePost, style: 'destructive' },
        { text: 'Hủy', style: 'cancel' },
      ]
    );
  };

  const handleEditPost = () => {
    if (!post) return;
    router.push(`/post/edit/${post.id}` as any);
  };

  const handleDeletePost = () => {
    Alert.alert(
      'Xác nhận xóa',
      'Hành động này không thể hoàn tác.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            try {
              await postService.deletePost(post!.id);
              Alert.alert('Thành công', 'Đã xóa bài đăng', [
                { text: 'OK', onPress: () => router.back() },
              ]);
            } catch (error) {
              console.error('Failed to delete post:', error);
              Alert.alert('Lỗi', 'Không thể xóa bài đăng');
            }
          },
        },
      ]
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Đang tải nội dung...</Text>
      </View>
    );
  }

  if (error || !post) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color="#ccc" />
        <Text style={styles.errorText}>Không thể hiển thị bài viết</Text>
        <TouchableOpacity style={styles.retryButton} onPress={loadPost}>
          <Text style={styles.retryButtonText}>Thử lại ngay</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const formattedDate = new Date(post.createdAt).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        keyboardVerticalOffset={headerHeight}
        style={{ flex: 1 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.headerAction}>
            <Ionicons name="chevron-back" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle} numberOfLines={1}>Chi tiết tin</Text>
          <TouchableOpacity 
            onPress={user && post.user.id === user.id ? handleMenuPress : () => {}} 
            style={styles.headerAction}
            disabled={!user || post.user.id !== user.id}
          >
            {user && post.user.id === user.id ? (
              <Ionicons name="ellipsis-horizontal" size={22} color="#333" />
            ) : <View style={{ width: 24 }} />}
          </TouchableOpacity>
        </View>

        <ScrollView 
          style={styles.scrollView} 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
          automaticallyAdjustKeyboardInsets={true}
        >
          {/* User Info Section */}
          <View style={styles.userInfoContainer}>
            <AvatarWithFrame
              uri={post.user.avatarUrl || ''}
              frame={post.user.selectedFrame}
              size={52}
            />
            <View style={styles.userDetails}>
              <Text style={styles.userName}>{post.user.nickName}</Text>
              <Text style={styles.userTime}>{formattedDate}</Text>
            </View>
          </View>

          {/* Post Content */}
          <View style={styles.contentSection}>
            <Text style={styles.contentBody}>{post.content}</Text>
            
            {/* Location Badge */}
            {post.locationName && (
              <View style={styles.locationBadge}>
                <Ionicons name="location" size={14} color="#007AFF" />
                <Text style={styles.locationText}>{post.locationName}</Text>
              </View>
            )}

            {/* Hashtags */}
            {post.hashtags.length > 0 && (
              <View style={styles.hashtagsWrapper}>
                {post.hashtags.map((tag, index) => (
                  <TouchableOpacity key={index}>
                    <Text style={styles.hashtagItem}>#{tag}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>

          {/* Visual Media */}
          {post.images.length > 0 && (
            <View style={styles.mediaContainer}>
              <ImageCarousel images={post.images} />
            </View>
          )}

          {/* Engagement Stats */}
          <View style={styles.engagementBar}>
            <TouchableOpacity 
              style={styles.statsOverview}
              onPress={() => setShowLikeList(true)}
            >
              <View style={styles.likeIcons}>
                <View style={[styles.miniIcon, { backgroundColor: '#FF2D55', zIndex: 2 }]}>
                  <Ionicons name="heart" size={10} color="#fff" />
                </View>
              </View>
              <Text style={styles.statsLabel}>
                {post.likeCount} người thích bài này
              </Text>
            </TouchableOpacity>
            
            <View style={styles.divider} />
            
            <View style={styles.actionsRow}>
              <LikeButton
                isLiked={post.isLiked}
                likeCount={post.likeCount}
                onToggle={onLike}
              />
              <View style={styles.actionItem}>
                <Ionicons name="chatbubble-outline" size={24} color="#666" />
                <Text style={styles.actionCount}>{post.commentCount}</Text>
              </View>
              <TouchableOpacity style={styles.actionItem}>
                <Ionicons name="share-social-outline" size={24} color="#666" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Comments Section */}
          <View style={styles.commentsContainer}>
            <View style={styles.commentsHeader}>
              <Text style={styles.commentsTitle}>Bình luận</Text>
              <View style={styles.commentsBadge}>
                <Text style={styles.commentsBadgeText}>{post.commentCount}</Text>
              </View>
            </View>
            
            <CommentList
              comments={comments}
              currentUserId={user?.id}
              onDeleteComment={onDeleteComment}
            />
          </View>
        </ScrollView>

        {/* Floating Comment Input */}
        <CommentInput onSubmit={onComment} />

        {/* Modal rendering outside of keyboard view to prevent layout conflicts */}
        {post && (
          <LikeListModal
            visible={showLikeList}
            postId={post.id}
            onClose={() => setShowLikeList(false)}
          />
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 15,
    fontWeight: '500',
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  errorText: {
    fontSize: 17,
    fontWeight: '600',
    color: '#333',
    marginVertical: 16,
  },
  retryButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: 25,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  retryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f2f2f2',
    backgroundColor: '#fff',
  },
  headerAction: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
    flex: 1,
    textAlign: 'center',
  },
  userInfoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  userDetails: {
    marginLeft: 14,
    flex: 1,
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 2,
  },
  userTime: {
    fontSize: 13,
    color: '#8e8e93',
    fontWeight: '400',
  },
  contentSection: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  contentBody: {
    fontSize: 17,
    lineHeight: 25,
    color: '#2c2c2e',
    marginBottom: 16,
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f8ff',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 13,
    color: '#007AFF',
    fontWeight: '600',
    marginLeft: 4,
  },
  hashtagsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  hashtagItem: {
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '500',
  },
  mediaContainer: {
    marginBottom: 8,
  },
  engagementBar: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#f2f2f2',
  },
  statsOverview: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  likeIcons: {
    flexDirection: 'row',
    marginRight: 10,
  },
  miniIcon: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  statsLabel: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: '#f2f2f2',
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  actionCount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  commentsContainer: {
    padding: 16,
    backgroundColor: '#fff',
  },
  commentsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  commentsTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1a1a1a',
  },
  commentsBadge: {
    backgroundColor: '#f2f2f7',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  commentsBadgeText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#8e8e93',
  },
});
