package com.mapic.repository;

import com.mapic.entity.UserVoucher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface UserVoucherRepository extends JpaRepository<UserVoucher, Long> {

    // Lấy danh sách voucher của User
    List<UserVoucher> findByUserId(UUID userId);

    // Kiểm tra user đã nhận voucher này chưa
    boolean existsByUserIdAndCouponId(UUID userId, Long couponId);
}
