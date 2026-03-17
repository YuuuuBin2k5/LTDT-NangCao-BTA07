/**
 * Comment list component with Premium UI (Bubble-based design)
 */
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { OptimizedImage } from '../../../shared/components/OptimizedImage';
import { Ionicons } from '@expo/vector-icons';
import type { Comment } from '../types/post.types';

interface CommentListProps {
  comments: Comment[];
  currentUserId?: string;
  onDeleteComment?: (commentId: number) => void;
}

export const CommentList: React.FC<CommentListProps> = ({
  comments,
  currentUserId,
  onDeleteComment,
}) => {
  const getTimeAgo = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Vừa xong';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} phút trước`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} giờ trước`;
    return date.toLocaleDateString('vi-VN');
  };

  if (comments.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="chatbubbles-outline" size={48} color="#f0f0f0" />
        <Text style={styles.emptyText}>Hãy là người đầu tiên bình luận!</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {comments.map((item) => {
        const isOwner = currentUserId === item.user.id;

        return (
          <View key={item.id} style={styles.commentWrapper}>
            {/* Avatar */}
            <OptimizedImage
              uri={item.user.avatarUrl || 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + item.user.username}
              style={styles.avatar}
            />

            {/* Comment Body */}
            <View style={styles.commentBody}>
              <View style={styles.bubble}>
                <View style={styles.commentHeader}>
                  <Text style={styles.userName}>{item.user.nickName}</Text>
                </View>
                <Text style={styles.commentText}>{item.content}</Text>
              </View>

              {/* Action row under bubble */}
              <View style={styles.actionRow}>
                <Text style={styles.timeAgo}>{getTimeAgo(item.createdAt)}</Text>
                {isOwner && onDeleteComment && (
                  <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => onDeleteComment(item.id)}
                  >
                    <Text style={styles.deleteButtonText}>Gỡ bỏ</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 20,
  },
  commentWrapper: {
    flexDirection: 'row',
    marginBottom: 20,
    paddingRight: 16,
  },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    marginRight: 10,
    backgroundColor: '#f5f5f5',
  },
  commentBody: {
    flex: 1,
  },
  bubble: {
    backgroundColor: '#f2f3f5',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
    maxWidth: '100%',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 2,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  commentText: {
    fontSize: 15,
    color: '#333',
    lineHeight: 20,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
    marginLeft: 12,
    gap: 16,
  },
  timeAgo: {
    fontSize: 12,
    fontWeight: '500',
    color: '#8e8e93',
  },
  deleteButton: {
    paddingVertical: 2,
  },
  deleteButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3B30',
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
    marginTop: 12,
    fontWeight: '500',
    textAlign: 'center',
  },
});
