import React, { useEffect, useState, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { apiClient } from '../../src/services/api/client';

export interface Coupon {
  id: number;
  code: string;
  discountType: 'PERCENT' | 'FIXED';
  discountValue: number;
  expiryDate?: string;
  description: string;
}

export interface UserVoucher {
  id: number;
  claimedAt: string;
  isUsed: boolean;
  coupon: Coupon;
}

export default function RewardsScreen() {
  const router = useRouter();
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);
  const [myVouchers, setMyVouchers] = useState<UserVoucher[]>([]);
  const [points, setPoints] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setIsLoading(true);
      // Giả định có endpoint lấy điểm của user hoặc auth current user
      const [couponsRes, myVouchersRes, authRes] = await Promise.all([
        apiClient.get<Coupon[]>('/coupons'),
        apiClient.get<UserVoucher[]>('/coupons/my'),
        apiClient.get<any>('/posts/test-auth') // Fallback điểm test
      ]);

      setAvailableCoupons(couponsRes || []);
      setMyVouchers(myVouchersRes || []);
      // Giả định từ test-auth trả về điểm gì đó hoặc set mặc định
      setPoints(500); 
    } catch (error) {
      console.error('Failed to load rewards data:', error);
      Alert.alert('Lỗi', 'Không thể tải dữ liệu khuyến mãi');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleClaim = async (couponId: number) => {
    try {
      await apiClient.post(`/coupons/${couponId}/claim`, {});
      Alert.alert('Thành công', 'Đổi voucher thành công!');
      fetchData(); // Reload
    } catch (error: any) {
      const msg = error?.response?.data?.error || 'Không thể đổi voucher';
      Alert.alert('Thất bại', msg);
    }
  };

  const renderCouponItem = ({ item }: { item: Coupon }) => (
    <View style={styles.couponCard}>
      <View style={styles.couponHeader}>
        <Text style={styles.couponCode}>{item.code}</Text>
        <Text style={styles.couponDiscount}>
          {item.discountType === 'PERCENT' ? `${item.discountValue}% OFF` : `-${item.discountValue}đ`}
        </Text>
      </View>
      <Text style={styles.couponDesc}>{item.description || 'Khuyến mãi đặc biệt.'}</Text>
      <TouchableOpacity style={styles.claimButton} onPress={() => handleClaim(item.id)}>
        <Text style={styles.claimButtonText}>Đổi (100 XP)</Text>
      </TouchableOpacity>
    </View>
  );

  const renderVoucherItem = ({ item }: { item: UserVoucher }) => (
    <View style={[styles.voucherCard, item.isUsed && styles.voucherUsed]}>
      <View style={styles.voucherInfo}>
        <Text style={styles.voucherCode}>{item.coupon.code}</Text>
        <Text style={styles.voucherStatus}>{item.isUsed ? 'Đã dùng' : 'Còn hiệu lực'}</Text>
      </View>
      <Text style={styles.voucherDate}>Nhận lúc: {new Date(item.claimedAt).toLocaleDateString('vi-VN')}</Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3498db" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backText}>‹ Quay lại</Text>
      </TouchableOpacity>

      {/* Wallet / Points Header */}
      <View style={styles.walletCard}>
        <Text style={styles.walletTitle}>Ví điểm đổi thưởng</Text>
        <Text style={styles.walletPoints}>{points} <Text style={styles.xpLabel}>XP</Text></Text>
        <Text style={styles.walletSub}>Hoàn thành nhiệm vụ & đánh giá để nhận thêm điểm!</Text>
      </View>

      {/* Available Coupons */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Khuyến mãi có sẵn</Text>
        {availableCoupons.length === 0 ? (
          <Text style={styles.emptyText}>Chưa có khuyến mãi đặc biệt nào.</Text>
        ) : (
          <FlatList
            data={availableCoupons}
            renderItem={renderCouponItem}
            keyExtractor={(item) => item.id.toString()}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
          />
        )}
      </View>

      {/* My claimed items */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kho Voucher của tôi</Text>
        {myVouchers.length === 0 ? (
          <Text style={styles.emptyText}>Bạn chưa nhận voucher nào.</Text>
        ) : (
          myVouchers.map((v) => <View key={v.id.toString()}>{renderVoucherItem({ item: v })}</View>)
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f9', padding: 16, paddingTop: 60 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  backButton: { marginBottom: 16 },
  backText: { fontSize: 16, color: '#3498db', fontWeight: 'bold' },
  walletCard: {
    backgroundColor: '#34495e',
    padding: 24,
    borderRadius: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 4,
  },
  walletTitle: { color: '#fff', fontSize: 16, opacity: 0.8 },
  walletPoints: { color: '#f39c12', fontSize: 36, fontWeight: 'bold', marginVertical: 8 },
  xpLabel: { fontSize: 18, color: '#fff' },
  walletSub: { color: '#bdc3c7', fontSize: 12 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#2c3e50', marginBottom: 12 },
  listContent: { paddingRight: 16 },
  couponCard: {
    backgroundColor: '#fff',
    width: 220,
    padding: 16,
    borderRadius: 12,
    marginRight: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  couponHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  couponCode: { fontWeight: 'bold', color: '#e74c3c' },
  couponDiscount: { fontWeight: 'bold', color: '#27ae60' },
  couponDesc: { fontSize: 13, color: '#666', marginBottom: 16, height: 40 },
  claimButton: { backgroundColor: '#3498db', padding: 8, borderRadius: 8, alignItems: 'center' },
  claimButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 13 },
  emptyText: { color: '#7f8c8d', fontSize: 14, fontStyle: 'italic' },
  voucherCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderLeftWidth: 5,
    borderLeftColor: '#2ecc71',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    elevation: 1,
  },
  voucherUsed: { borderLeftColor: '#bdc3c7', opacity: 0.6 },
  voucherInfo: { flex: 1 },
  voucherCode: { fontSize: 16, fontWeight: 'bold', color: '#2c3e50' },
  voucherStatus: { fontSize: 12, color: '#7f8c8d', marginTop: 4 },
  voucherDate: { fontSize: 11, color: '#95a5a6' },
});
