import React, { useState, useCallback } from "react";
import { StyleSheet, View, Text, FlatList, RefreshControl, ActivityIndicator, TouchableOpacity, SafeAreaView, Platform } from "react-native";
import { useRouter } from "expo-router";
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { useFeedPosts } from "../../../src/features/posts/hooks/useFeedPosts";
import { useFeedFilters } from "../../../src/features/posts/hooks/useFeedFilters";
import { PostCard } from "../../../src/features/posts/components/PostCard";
import { FilterBar } from "../../../src/features/posts/components/FilterBar";
import { ActiveFiltersBar } from "../../../src/features/posts/components/ActiveFiltersBar";
import { FeedFilterBottomSheet } from "../../../src/features/posts/components/FeedFilterBottomSheet";
import { FilterPresetManager } from "../../../src/features/posts/components/FilterPresetManager";
import { TrendingPlacesHorizontal } from "../../../src/features/posts/components/TrendingPlacesHorizontal";
import { TrendingPostsMasonry } from "../../../src/features/posts/components/TrendingPostsMasonry";
import { ScrollToTopButton } from "../../../src/shared/components";
import type { Post } from "../../../src/features/posts/types/post.types";
import type { FilterConfig } from "../../../src/features/posts/types/filter.types";

export default function FeedScreen() {
  const router = useRouter();
  const [filterSheetVisible, setFilterSheetVisible] = useState(false);
  const [presetManagerVisible, setPresetManagerVisible] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [showScrollToTop, setShowScrollToTop] = useState(false);
  const flatListRef = React.useRef<FlatList>(null);
  
  const {
    filters,
    addFilter,
    removeFilter,
    clearFilters,
    toggleFilter,
    hasActiveFilters,
  } = useFeedFilters();

  // Get user location for location-based filters
  React.useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }
    })();
  }, []);
  
  const {
    posts,
    isLoading,
    isLoadingMore,
    hasMore,
    refresh,
    loadMore,
  } = useFeedPosts({
    filters,
    latitude: userLocation?.latitude,
    longitude: userLocation?.longitude,
    radius: 5,
  });

  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      await refresh();
    } finally {
      setIsRefreshing(false);
    }
  }, [refresh]);

  const handlePostPress = useCallback((post: Post) => {
    router.push(`/post/${post.id}` as any);
  }, [router]);

  const handleEndReached = useCallback(() => {
    if (hasMore && !isLoading) {
      loadMore();
    }
  }, [hasMore, isLoading, loadMore]);

  const handleFilterPress = useCallback((filter: FilterConfig) => {
    toggleFilter(filter);
  }, [toggleFilter]);

  const handleApplyFilters = useCallback((newFilters: FilterConfig[]) => {
    clearFilters();
    newFilters.forEach(filter => addFilter(filter));
  }, [clearFilters, addFilter]);

  const handleApplyPreset = useCallback((presetFilters: FilterConfig[]) => {
    clearFilters();
    presetFilters.forEach(filter => addFilter(filter));
  }, [clearFilters, addFilter]);

  const renderPost = useCallback(({ item }: { item: Post }) => (
    <PostCard post={item} onPress={handlePostPress} />
  ), [handlePostPress]);

  const handleScroll = useCallback((event: any) => {
    const offsetY = event.nativeEvent.contentOffset.y;
    setShowScrollToTop(offsetY > 300);
  }, []);

  const scrollToTop = useCallback(() => {
    flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
  }, []);

  const renderHeader = () => (
    <View style={styles.headerContent}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>Bảng tin</Text>
        <TouchableOpacity 
          style={styles.notificationBtn}
          onPress={() => router.push('/settings')}
        >
          <Ionicons name="notifications-outline" size={24} color="#1C1C1E" />
          <View style={styles.badge} />
        </TouchableOpacity>
      </View>
      
      <FilterBar
        activeFilters={filters}
        onFilterPress={handleFilterPress}
        onMorePress={() => setFilterSheetVisible(true)}
        onPresetsPress={() => setPresetManagerVisible(true)}
      />
      
      <ActiveFiltersBar
        filters={filters}
        onRemove={removeFilter}
        onClear={clearFilters}
      />
      
      {!hasActiveFilters && (
        <View style={styles.trendingSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Địa điểm nổi bật</Text>
          </View>
          <TrendingPlacesHorizontal />
        </View>
      )}
    </View>
  );

  const renderFooter = () => {
    if (!isLoadingMore) return <View style={{ height: 100 }} />;
    
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color="#007AFF" />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading && posts.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.emptyText}>Đang cập nhật bài viết...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyIconContainer}>
          <Ionicons name="newspaper-outline" size={64} color="#E5E5EA" />
        </View>
        <Text style={styles.emptyText}>Chưa có hoạt động mới nào</Text>
        <Text style={styles.emptySubtext}>
          {hasActiveFilters 
            ? 'Thử thay đổi bộ lọc để khám phá thêm nội dung thú vị.'
            : 'Hãy bắt đầu bằng cách kết nối với bạn bè của bạn!'}
        </Text>
        {hasActiveFilters && (
          <TouchableOpacity style={styles.clearFiltersButton} onPress={clearFilters}>
            <Text style={styles.clearFiltersButtonText}>Xóa tất cả bộ lọc</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  const isTrendingFilterActive = filters.some(f => f.type === 'ENGAGEMENT' && f.value === 'trending');

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <FlatList
          ref={flatListRef}
          data={isTrendingFilterActive ? [] : posts}
          renderItem={isTrendingFilterActive ? null : renderPost}
          keyExtractor={(item) => item.id.toString()}
          onScroll={handleScroll}
          scrollEventThrottle={16}
          ListHeaderComponent={
            <>
              {renderHeader()}
              {isTrendingFilterActive && (
                <TrendingPostsMasonry 
                  posts={posts} 
                  isLoading={isLoading && posts.length === 0} 
                />
              )}
            </>
          }
          ListFooterComponent={renderFooter}
          ListEmptyComponent={posts.length === 0 ? renderEmpty : null}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              tintColor="#007AFF"
              colors={["#007AFF"]}
            />
          }
          contentContainerStyle={posts.length === 0 ? styles.emptyList : undefined}
        />
        
        <FeedFilterBottomSheet
          visible={filterSheetVisible}
          onClose={() => setFilterSheetVisible(false)}
          activeFilters={filters}
          onApplyFilters={handleApplyFilters}
        />
        
        <FilterPresetManager
          visible={presetManagerVisible}
          onClose={() => setPresetManagerVisible(false)}
          currentFilters={filters}
          onApplyPreset={handleApplyPreset}
        />

        <ScrollToTopButton 
          visible={showScrollToTop} 
          onPress={scrollToTop} 
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },
  container: {
    flex: 1,
    backgroundColor: "#F8F8FA", // Softer background for premium look
  },
  trendingContainer: {
    flex: 1,
  },
  headerContent: {
    backgroundColor: "#fff",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    paddingBottom: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Platform.OS === 'ios' ? 10 : 20,
    paddingHorizontal: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: '#1C1C1E',
    letterSpacing: -0.5,
  },
  notificationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: 12,
    right: 13,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FF3B30',
    borderWidth: 2,
    borderColor: '#F2F2F7',
  },
  trendingSection: {
    marginTop: 8,
  },
  sectionHeader: {
    paddingHorizontal: 24,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: '#1C1C1E',
  },
  footer: {
    paddingVertical: 32,
    alignItems: 'center',
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyText: {
    fontSize: 19,
    fontWeight: '800',
    color: '#1C1C1E',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  clearFiltersButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  clearFiltersButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});
