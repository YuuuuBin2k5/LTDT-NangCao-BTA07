package com.mapic.controller;

import com.mapic.dto.CreateReviewRequest;
import com.mapic.dto.ReviewDTO;
import com.mapic.entity.User;
import com.mapic.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
@Slf4j
public class ReviewController {

    private final ReviewService reviewService;

    /**
     * Helper method to extract user ID from UserDetails
     */
    private UUID getUserId(UserDetails userDetails) {
        if (userDetails instanceof User) {
            return ((User) userDetails).getId();
        }
        return null;
    }

    /**
     * Create a new review for a place
     * POST /api/reviews
     */
    @PostMapping
    public ResponseEntity<ReviewDTO> createReview(
            @Valid @RequestBody CreateReviewRequest request,
            @AuthenticationPrincipal UserDetails userDetails
    ) {
        log.info("REST request to create review for place {}", request.getPlaceId());
        UUID userId = getUserId(userDetails);
        
        if (userId == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        ReviewDTO reviewDTO = reviewService.createReview(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(reviewDTO);
    }

    /**
     * Get reviews for a place with permission filtering
     * GET /api/reviews/place/{placeId}
     */
    @GetMapping("/place/{placeId}")
    public ResponseEntity<List<ReviewDTO>> getReviewsForPlace(
            @PathVariable Long placeId,
            @AuthenticationPrincipal(errorOnInvalidType = false) UserDetails userDetails
    ) {
        log.info("REST request to get reviews for place {}", placeId);
        UUID userId = userDetails != null ? getUserId(userDetails) : null;
        
        List<ReviewDTO> reviews = reviewService.getReviewsForPlace(placeId, userId);
        return ResponseEntity.ok(reviews);
    }
}
