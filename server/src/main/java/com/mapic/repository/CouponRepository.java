package com.mapic.repository;

import com.mapic.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {

    // Lấy danh sách coupon còn hạn và chưa dùng hết lượt
    @Query("""
        SELECT c FROM Coupon c 
        WHERE c.isActive = true 
        AND c.expiryDate > :now 
        AND (c.usageLimit IS NULL OR c.usedCount < c.usageLimit)
        """)
    List<Coupon> findAvailableCoupons(@Param("now") LocalDateTime now);

    // Tìm theo code
    java.util.Optional<Coupon> findByCode(String code);
}
