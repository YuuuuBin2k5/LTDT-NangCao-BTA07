/**
 * LikeListModal - Shows list of users who liked a post in a Premium Bottom Sheet
 */
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Pressable,
  Dimensions,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { postService } from '../services/post.service';
import type { UserSummary } from '../types/post.types';
import { AvatarWithFrame } from '../../../shared/components/AvatarWithFrame';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface LikeListModalProps {
  visible: boolean;
  postId: number;
  onClose: () => void;
  onUserPress?: (userId: string) => void;
}

export const LikeListModal: React.FC<LikeListModalProps> = ({
  visible,
  postId,
  onClose,
  onUserPress,
}) => {
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (visible) {
      loadLikes();
    }
  }, [visible, postId]);

  const loadLikes = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await postService.getLikes(postId);
      setUsers(data.content || []);
    } catch (err) {
      setError(err as Error);
      console.error('Failed to load likes:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const renderUser = ({ item }: { item: UserSummary }) => (
    <TouchableOpacity
      style={styles.userCard}
      onPress={() => {
        if (onUserPress) {
          onUserPress(item.id);
          onClose();
        }
      }}
    >
      <AvatarWithFrame
        uri={item.avatarUrl || ''}
        frame={item.selectedFrame}
        size={46}
      />
      
      <View style={styles.userTextContainer}>
        <Text style={styles.nickName}>{item.nickName}</Text>
        <Text style={styles.username}>@{item.username}</Text>
      </View>

      <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.fullOverlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        
        <View style={styles.sheetContainer}>
          {/* Grab Handle */}
          <View style={styles.grabHandleContainer}>
            <View style={styles.grabHandle} />
          </View>

          {/* Header */}
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Lượt thích</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeAction}>
              <Ionicons name="close-circle" size={28} color="#E5E5EA" />
            </TouchableOpacity>
          </View>

          {/* Content Area */}
          <View style={styles.sheetContent}>
            {isLoading ? (
              <View style={styles.stateContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text style={styles.stateText}>Đang cập nhật danh sách...</Text>
              </View>
            ) : error ? (
              <View style={styles.stateContainer}>
                <Ionicons name="cloud-offline-outline" size={48} color="#FF3B30" />
                <Text style={styles.stateText}>Không thể kết nối máy chủ</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={loadLikes}>
                  <Text style={styles.retryBtnText}>Thử lại</Text>
                </TouchableOpacity>
              </View>
            ) : users.length === 0 ? (
              <View style={styles.stateContainer}>
                <Ionicons name="heart-dislike-outline" size={48} color="#D1D1D6" />
                <Text style={styles.stateText}>Chưa có ai bày tỏ cảm xúc</Text>
              </View>
            ) : (
              <FlatList
                data={users}
                renderItem={renderUser}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.listPadding}
                showsVerticalScrollIndicator={false}
              />
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  fullOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  sheetContainer: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    height: SCREEN_HEIGHT * 0.7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 25,
  },
  grabHandleContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  grabHandle: {
    width: 40,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#E5E5EA',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  sheetTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  closeAction: {
    padding: 2,
  },
  sheetContent: {
    flex: 1,
  },
  listPadding: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 40 : 20,
  },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  userTextContainer: {
    marginLeft: 16,
    flex: 1,
  },
  nickName: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1C1C1E',
    marginBottom: 2,
  },
  username: {
    fontSize: 14,
    color: '#8E8E93',
  },
  stateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  stateText: {
    marginTop: 16,
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    fontWeight: '500',
  },
  retryBtn: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 20,
  },
  retryBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
