package com.mapic.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "coupons", indexes = {
    @Index(name = "idx_coupons_code", columnList = "code", unique = true),
    @Index(name = "idx_coupons_active", columnList = "is_active")
})
@Getter 
@Setter 
@NoArgsConstructor 
@AllArgsConstructor 
@Builder
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 50)
    private String code;

    @Column(nullable = false)
    private String description;

    @Column(name = "discount_percent")
    private Integer discountPercent; // % giảm giá

    @Column(name = "discount_amount")
    private Integer discountAmount;  // Số tiền giảm cố định

    @Column(name = "min_spend")
    private Integer minSpend;        // Chi tiêu tối thiểu

    @Column(name = "max_discount")
    private Integer maxDiscount;    // Giảm tối đa (cho %)

    @Column(name = "expiry_date")
    private LocalDateTime expiryDate;

    @Column(name = "usage_limit")
    private Integer usageLimit;      // Số lượt dùng tối đa

    @Column(name = "used_count", nullable = false)
    @Builder.Default
    private Integer usedCount = 0;   // Số lượt đã dùng

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    /**
     * Kiểm tra xem coupon có còn hợp lệ hay không
     */
    public boolean isValid() {
        if (!isActive) return false;
        if (expiryDate != null && expiryDate.isBefore(LocalDateTime.now())) return false;
        if (usageLimit != null && usedCount >= usageLimit) return false;
        return true;
    }
}
