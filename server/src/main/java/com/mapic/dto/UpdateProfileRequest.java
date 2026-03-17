package com.mapic.dto;

import lombok.Data;
import com.mapic.entity.ProfileVisibility;

@Data
public class UpdateProfileRequest {
    private String nickName;
    private String bio;
    private String avatarUrl;
    private ProfileVisibility profileVisibility;
}
