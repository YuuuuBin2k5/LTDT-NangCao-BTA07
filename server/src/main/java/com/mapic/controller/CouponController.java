package com.mapic.controller;

import com.mapic.entity.Coupon;
import com.mapic.entity.User;
import com.mapic.entity.UserVoucher;
import com.mapic.entity.UserXp;
import com.mapic.repository.CouponRepository;
import com.mapic.repository.UserVoucherRepository;
import com.mapic.repository.UserXpRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
@Slf4j
public class CouponController {

    private final CouponRepository couponRepository;
    private final UserVoucherRepository userVoucherRepository;
    private final UserXpRepository userXpRepository;

    private UUID getUserId(UserDetails userDetails) {
        if (userDetails instanceof User) {
            return ((User) userDetails).getId();
        }
        return null;
    }

    /**
     * Get available coupons for claiming
     */
    @GetMapping
    public ResponseEntity<List<Coupon>> getAvailableCoupons() {
        return ResponseEntity.ok(couponRepository.findAvailableCoupons(LocalDateTime.now()));
    }

    /**
     * Get claimed vouchers for current user
     */
    @GetMapping("/my")
    public ResponseEntity<List<UserVoucher>> getMyVouchers(@AuthenticationPrincipal UserDetails userDetails) {
        UUID userId = getUserId(userDetails);
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(userVoucherRepository.findByUserId(userId));
    }

    /**
     * Claim a coupon using XP
     */
    @PostMapping("/{id}/claim")
    @Transactional
    public ResponseEntity<?> claimCoupon(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        UUID userId = getUserId(userDetails);
        if (userId == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Coupon không tồn tại"));

        if (coupon.getExpiryDate() != null && coupon.getExpiryDate().isBefore(LocalDateTime.now())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Coupon đã hết hạn"));
        }

        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Coupon đã hết lượt sử dụng"));
        }

        boolean alreadyClaimed = userVoucherRepository.existsByUserIdAndCouponId(userId, id);
        if (alreadyClaimed) {
            return ResponseEntity.badRequest().body(Map.of("error", "Bạn đã nhận coupon này rồi"));
        }

        UserXp xp = userXpRepository.findById(userId)
                .orElseGet(() -> UserXp.builder().userId(userId).spendableXp(0).build());

        int cost = 100; // Giả sử giá đổi là 100 XP
        if (xp.getSpendableXp() < cost) {
            return ResponseEntity.badRequest().body(Map.of("error", "Bạn không đủ điểm (Cần " + cost + " XP)"));
        }

        // Deduct XP
        xp.setSpendableXp(xp.getSpendableXp() - cost);
        userXpRepository.save(xp);

        // Save UserVoucher
        UserVoucher voucher = UserVoucher.builder()
                .userId(userId)
                .coupon(coupon)
                .isUsed(false)
                .build();
                
        userVoucherRepository.save(voucher);
        
        // Update Count
        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);

        return ResponseEntity.ok(Map.of("message", "Đổi voucher thành công!", "pointsDeducted", cost));
    }
}
