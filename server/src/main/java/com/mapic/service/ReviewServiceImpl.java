package com.mapic.service;

import com.mapic.dto.ReviewAuthorDTO;
import com.mapic.dto.ReviewDTO;
import com.mapic.entity.Review;
import com.mapic.entity.Place;
import com.mapic.entity.User;
import com.mapic.entity.UserXp;
import com.mapic.repository.ReviewRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

/**
 * Implementation of ReviewService.
 * Implements critical permission logic for review visibility:
 * - Public reviews are visible to everyone
 * - Private reviews are only visible to friends of the author
 */
@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class ReviewServiceImpl implements ReviewService {
    
    private final ReviewRepository reviewRepository;
    private final FriendshipService friendshipService;
    private final com.mapic.repository.MissionCartItemRepository missionCartItemRepository;
    private final com.mapic.repository.PlaceRepository placeRepository;
    private final com.mapic.repository.UserRepository userRepository;
    private final com.mapic.repository.UserXpRepository userXpRepository;
    
    /**
     * Get all reviews for a place that the authenticated user is authorized to view.
     * Implements three-step permission logic:
     * 1. Get all public reviews for the place
     * 2. Get friend IDs of authenticated user via FriendshipService
     * 3. Get private reviews from friends only
     * 
     * @param placeId The ID of the place
     * @param authenticatedUserId The ID of the authenticated user requesting reviews
     * @return List of ReviewDTO objects the user is authorized to view
     */
    @Override
    public List<ReviewDTO> getReviewsForPlace(Long placeId, UUID authenticatedUserId) {
        log.debug("Getting reviews for place {} for user {}", placeId, authenticatedUserId);
        
        // Step 1: Get all public reviews for the place
        List<Review> publicReviews = reviewRepository.findByPlaceIdAndIsPublicTrue(placeId);
        log.debug("Found {} public reviews for place {}", publicReviews.size(), placeId);
        
        // Step 2: Get friend IDs of authenticated user via FriendshipService
        Set<UUID> friendIds = friendshipService.getFriendIds(authenticatedUserId);
        log.debug("User {} has {} friends", authenticatedUserId, friendIds.size());
        
        // Step 3: Get private reviews from friends only
        List<Review> privateReviewsFromFriends = new ArrayList<>();
        if (!friendIds.isEmpty()) {
            privateReviewsFromFriends = reviewRepository
                .findByPlaceIdAndIsPublicFalseAndUserIdIn(placeId, friendIds);
            log.debug("Found {} private reviews from friends for place {}", 
                privateReviewsFromFriends.size(), placeId);
        }
        
        // Step 4: Combine and convert to DTOs
        List<Review> allReviews = new ArrayList<>();
        allReviews.addAll(publicReviews);
        allReviews.addAll(privateReviewsFromFriends);
        
        List<ReviewDTO> reviewDTOs = allReviews.stream()
            .map(this::convertToDTO)
            .collect(Collectors.toList());
        
        log.debug("Returning {} total reviews for place {} to user {}", 
            reviewDTOs.size(), placeId, authenticatedUserId);
        
        return reviewDTOs;
    }

    /**
     * Create a new review for a place.
     */
    @Override
    @Transactional
    public ReviewDTO createReview(com.mapic.dto.CreateReviewRequest request, UUID userId) {
        log.debug("Creating review for place {} by user {}", request.getPlaceId(), userId);
        
        Place place = placeRepository.findById(request.getPlaceId())
            .orElseThrow(() -> new IllegalArgumentException("Place not found with ID: " + request.getPlaceId()));
            
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("User not found with ID: " + userId));
            
        boolean hasVisited = missionCartItemRepository.existsCompletedMissionForPlace(userId, request.getPlaceId());
        if (!hasVisited) {
            throw new IllegalStateException("Bạn chỉ được đánh giá địa điểm này sau khi đã tham quan thành công!");
        }
        
        Review review = Review.builder()
            .place(place)
            .user(user)
            .content(request.getContent())
            .rating(request.getRating())
            .isPublic(request.getIsPublic() != null ? request.getIsPublic() : true)
            .build();
            
        Review savedReview = reviewRepository.save(review);
        
        // Cập nhật lượt review cho Place
        place.incrementReviewCount();
        placeRepository.save(place);
        
        // Tặng điểm (XP)
        UserXp userXp = userXpRepository.findById(userId)
            .orElseGet(() -> UserXp.builder().userId(userId).build());
        userXp.addXp(50); 
        userXpRepository.save(userXp);
        
        log.info("User {} reviewed place {}. Awarded 50 XP.", userId, request.getPlaceId());
        
        return convertToDTO(savedReview);
    }
    
    /**
     * Convert Review entity to ReviewDTO.
     * Excludes sensitive user data (email, phone, password) from the response.
     * 
     * @param review The Review entity to convert
     * @return ReviewDTO with safe user information
     */
    private ReviewDTO convertToDTO(Review review) {
        ReviewAuthorDTO author = ReviewAuthorDTO.builder()
            .id(review.getUser().getId().toString())
            .name(review.getUser().getNickName())
            .avatarUrl(review.getUser().getAvatarUrl())
            .build();
        
        return ReviewDTO.builder()
            .id(review.getId())
            .content(review.getContent())
            .rating(review.getRating())
            .isPublic(review.getIsPublic())
            .createdAt(review.getCreatedAt())
            .author(author)
            .build();
    }
}
