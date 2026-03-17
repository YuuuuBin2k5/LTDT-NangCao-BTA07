/**
 * Screen for creating a new post with offline support and Premium UI
 */
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  Dimensions,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useCreatePost } from '../hooks/useCreatePost';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { useNetwork } from '../../../shared/contexts/NetworkContext';
import { imageService } from '../services/image.service';
import { PostPrivacy } from '../types/post.types';
import { useAuth } from '../../../store/contexts';
import { AvatarWithFrame } from '../../../shared/components/AvatarWithFrame';

const { width } = Dimensions.get('window');

export const CreatePostScreen: React.FC = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { createPost, isLoading, error: createPostError } = useCreatePost();
  const { queueSize } = useOfflineSync();
  const { isConnected, isInternetReachable } = useNetwork();

  const [content, setContent] = useState('');
  const [imageUris, setImageUris] = useState<string[]>([]);
  const [location, setLocation] = useState<Location.LocationObject | null>(null);
  const [locationName, setLocationName] = useState('');
  const [privacy, setPrivacy] = useState<PostPrivacy>(PostPrivacy.PUBLIC);

  const isOnline = isConnected && (isInternetReachable === null || isInternetReachable);

  /**
   * Get current location
   */
  const getCurrentLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Lỗi', 'Cần quyền truy cập vị trí');
        return;
      }

      const loc = await Location.getCurrentPositionAsync({});
      setLocation(loc);

      // Reverse geocode to get address
      const addresses = await Location.reverseGeocodeAsync({
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
      });

      if (addresses.length > 0) {
        const addr = addresses[0];
        const name = [addr.street, addr.city]
          .filter(Boolean)
          .join(', ');
        setLocationName(name || 'Vị trí hiện tại');
      }
    } catch (error) {
      console.error('Failed to get location:', error);
      Alert.alert('Lỗi', 'Không thể lấy vị trí hiện tại');
    }
  };

  /**
   * Pick images from library
   */
  const handlePickImages = async () => {
    try {
      const maxImages = 5 - imageUris.length;
      if (maxImages <= 0) {
        Alert.alert('Thông báo', 'Tối đa 5 ảnh mỗi bài đăng');
        return;
      }

      const uris = await imageService.pickImages(maxImages);
      setImageUris([...imageUris, ...uris]);
    } catch (error) {
      console.error('Failed to pick images:', error);
      Alert.alert('Lỗi', 'Không thể chọn ảnh');
    }
  };

  /**
   * Take photo with camera
   */
  const handleTakePhoto = async () => {
    try {
      if (imageUris.length >= 5) {
        Alert.alert('Thông báo', 'Tối đa 5 ảnh mỗi bài đăng');
        return;
      }

      const uri = await imageService.takePhoto();
      if (uri) {
        setImageUris([...imageUris, uri]);
      }
    } catch (error) {
      console.error('Failed to take photo:', error);
      Alert.alert('Lỗi', 'Không thể chụp ảnh');
    }
  };

  /**
   * Remove image
   */
  const handleRemoveImage = (index: number) => {
    setImageUris(imageUris.filter((_, i) => i !== index));
  };

  /**
   * Submit post
   */
  const handleSubmit = async () => {
    if (!content.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập nội dung');
      return;
    }

    if (!location) {
      Alert.alert('Lỗi', 'Vui lòng chọn vị trí');
      return;
    }

    const post = await createPost(
      {
        content: content.trim(),
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        locationName,
        privacy,
      },
      imageUris
    );

    if (post) {
      Alert.alert('Thành công', 'Đã đăng bài', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } else if (!isOnline) {
      Alert.alert(
        'Đã lưu',
        'Bạn đang offline. Bài đăng sẽ được tự động đăng khi có kết nối.',
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } else {
      const errorMessage = createPostError?.message || 'Không thể đăng bài';
      Alert.alert('Lỗi', errorMessage);
    }
  };

  const renderPrivacyIcon = () => {
    switch (privacy) {
      case PostPrivacy.PUBLIC: return 'globe-outline';
      case PostPrivacy.FRIENDS_ONLY: return 'people-outline';
      case PostPrivacy.PRIVATE: return 'lock-closed-outline';
      default: return 'globe-outline';
    }
  };

  const getPrivacyLabel = () => {
    switch (privacy) {
      case PostPrivacy.PUBLIC: return 'Công khai';
      case PostPrivacy.FRIENDS_ONLY: return 'Bạn bè';
      case PostPrivacy.PRIVATE: return 'Chỉ mình tôi';
      default: return 'Công khai';
    }
  };

  const handleTogglePrivacy = () => {
    const options = [PostPrivacy.PUBLIC, PostPrivacy.FRIENDS_ONLY, PostPrivacy.PRIVATE];
    const currentIndex = options.indexOf(privacy);
    const nextIndex = (currentIndex + 1) % options.length;
    setPrivacy(options[nextIndex]);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={styles.container}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{ flex: 1 }}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeButton}>
              <Ionicons name="close" size={28} color="#333" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Tạo bài viết</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView 
            style={styles.scrollContainer} 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Offline/Queue Banners */}
            {!isOnline && (
              <View style={styles.offlineBanner}>
                <Ionicons name="cloud-offline-outline" size={20} color="#fff" />
                <Text style={styles.offlineBannerText}>Đang offline - Sẽ tự động đăng sau</Text>
              </View>
            )}
            
            {/* Profile Section */}
            <View style={styles.profileSection}>
              <AvatarWithFrame
                uri={user?.avatarUrl || ''}
                frame={user?.selectedFrame}
                size={50}
              />
              <View style={styles.userInfo}>
                <Text style={styles.userName}>{user?.nickName || user?.username}</Text>
                <TouchableOpacity 
                  style={styles.privacyPicker} 
                  onPress={handleTogglePrivacy}
                >
                  <Ionicons name={renderPrivacyIcon()} size={14} color="#666" />
                  <Text style={styles.privacyText}>{getPrivacyLabel()}</Text>
                  <Ionicons name="chevron-down" size={12} color="#666" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Content Input */}
            <TextInput
              style={styles.contentInput}
              placeholder="Chia sẻ khoảnh khắc của bạn..."
              placeholderTextColor="#999"
              multiline
              value={content}
              onChangeText={setContent}
              maxLength={5000}
            />

            {/* Horizontal Images List */}
            {imageUris.length > 0 && (
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false} 
                style={styles.imageScroll}
                contentContainerStyle={styles.imageScrollContent}
              >
                {imageUris.map((uri, index) => (
                  <View key={index} style={styles.imageWrapper}>
                    <Image source={{ uri }} style={styles.previewImage} />
                    <TouchableOpacity
                      style={styles.removeImageBtn}
                      onPress={() => handleRemoveImage(index)}
                    >
                      <Ionicons name="close-circle" size={24} color="rgba(255,255,255,0.9)" />
                    </TouchableOpacity>
                  </View>
                ))}
                {imageUris.length < 5 && (
                  <TouchableOpacity style={styles.addImageCard} onPress={handlePickImages}>
                    <Ionicons name="add" size={32} color="#999" />
                    <Text style={styles.addImageText}>{imageUris.length}/5</Text>
                  </TouchableOpacity>
                )}
              </ScrollView>
            )}

            {/* Location Display */}
            <View style={styles.locationContainer}>
              {location ? (
                <View style={styles.activeLocation}>
                  <View style={styles.locationIconBg}>
                    <Ionicons name="location" size={18} color="#007AFF" />
                  </View>
                  <Text style={styles.locationLabel} numberOfLines={1}>
                    {locationName || 'Vị trí hiện tại'}
                  </Text>
                  <TouchableOpacity onPress={() => setLocation(null)}>
                    <Ionicons name="close-circle-outline" size={20} color="#999" />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity style={styles.addLocationBtn} onPress={getCurrentLocation}>
                  <Ionicons name="location-outline" size={20} color="#666" />
                  <Text style={styles.addLocationText}>Đính kèm vị trí của bạn</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>

          {/* Bottom Action Bar */}
          <View style={styles.bottomBar}>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionBtn} onPress={handlePickImages}>
                <Ionicons name="image-outline" size={26} color="#4CAF50" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={handleTakePhoto}>
                <Ionicons name="camera-outline" size={26} color="#FF9800" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={getCurrentLocation}>
                <Ionicons name="pin-outline" size={26} color="#2196F3" />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionBtn} onPress={() => Alert.alert('Tính năng', 'Gắn thẻ bạn bè sắp ra mắt!')}>
                <Ionicons name="person-add-outline" size={24} color="#9C27B0" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity 
              onPress={handleSubmit}
              disabled={isLoading || !content.trim() || !location}
              style={styles.submitContainer}
            >
              <LinearGradient
                colors={(!content.trim() || !location) ? ['#ccc', '#bbb'] : ['#0082FF', '#0055FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.submitGradient}
              >
                {isLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitText}>
                    {isOnline ? 'Đăng ngay' : 'Lưu bản nháp'}
                  </Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 50 : 40,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  closeButton: {
    padding: 4,
  },
  scrollContainer: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FF9800',
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 16,
    gap: 8,
  },
  offlineBannerText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  profileSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  userInfo: {
    marginLeft: 12,
  },
  userName: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  privacyPicker: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    gap: 4,
  },
  privacyText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
  },
  contentInput: {
    fontSize: 19,
    lineHeight: 26,
    color: '#333',
    minHeight: 150,
    textAlignVertical: 'top',
    paddingTop: 0,
  },
  imageScroll: {
    marginTop: 20,
    marginBottom: 10,
  },
  imageScrollContent: {
    paddingRight: 16,
    gap: 12,
  },
  imageWrapper: {
    position: 'relative',
  },
  previewImage: {
    width: 250,
    height: 350,
    borderRadius: 16,
    backgroundColor: '#f5f5f5',
  },
  removeImageBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  addImageCard: {
    width: 100,
    height: 350,
    backgroundColor: '#f8f9fa',
    borderRadius: 16,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageText: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    fontWeight: '600',
  },
  locationContainer: {
    marginTop: 24,
    paddingBottom: 40,
  },
  addLocationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    gap: 10,
  },
  addLocationText: {
    fontSize: 15,
    color: '#666',
    fontWeight: '500',
  },
  activeLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F4FF',
    padding: 10,
    borderRadius: 12,
    gap: 10,
  },
  locationIconBg: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  locationLabel: {
    flex: 1,
    fontSize: 15,
    color: '#007AFF',
    fontWeight: '600',
  },
  bottomBar: {
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    backgroundColor: '#fff',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  actionBtn: {
    width: 48,
    height: 48,
    backgroundColor: '#f8f9fa',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitContainer: {
    width: '100%',
    shadowColor: '#0082FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  submitGradient: {
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});
